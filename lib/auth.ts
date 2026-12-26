import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import { prisma } from "./prisma";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { Adapter } from "next-auth/adapters";
import { Role } from "@prisma/client";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma) as Adapter,
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) {
          return null;
        }

        // cari user di database
        const user = await prisma.user.findUnique({
          where: {
            email: (credentials.email as string).trim().toLowerCase(),
          },
          include: {
            toko: {
              select: {
                id: true,
              },
            },
          },
        });

        // jika user atau password tidak cocok, kembalikan null
        if (!user || !user?.password) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password,
        );

        // jika password tidak valid
        if (!isPasswordValid) {
          return null;
        }

        // jika user dan password valid
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role as Role,
          tokoId: user.toko?.id,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      // saat login pertama, isi token dari hasil authorize()
      if (user) {
        token.id = user.id as string;
      }

      if (!token.id) return token;

      // Baca ulang data penting dari database di setiap pengecekan sesi.
      // Dengan begitu perubahan role, pembuatan toko, atau penghapusan akun
      // langsung berlaku tanpa menunggu token kedaluwarsa.
      const fresh = await prisma.user.findUnique({
        where: { id: token.id },
        select: {
          name: true,
          email: true,
          image: true,
          role: true,
          emailVerified: true,
          passwordChangedAt: true,
          toko: { select: { id: true } },
        },
      });

      // akun sudah dihapus: batalkan sesi
      if (!fresh) return null;

      // password diganti atau direset setelah token ini dibuat: sesi lama
      // (mis. yang dicuri) tidak boleh tetap hidup
      if (
        fresh.passwordChangedAt &&
        typeof token.iat === "number" &&
        token.iat * 1000 < fresh.passwordChangedAt.getTime()
      ) {
        return null;
      }

      token.name = fresh.name ?? "";
      token.email = fresh.email ?? "";
      token.image = fresh.image ?? "";
      token.role = fresh.role;
      token.isEmailVerified = !!fresh.emailVerified;
      token.tokoId = fresh.toko?.id;

      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.image = token.image;
        session.user.role = token.role;
        session.user.isEmailVerified = !!token.isEmailVerified;
        session.user.tokoId = token.tokoId as string;
      }

      return session;
    },
  },
});
