// Pisahkan nama situs jadi dua bagian: bagian kedua diberi warna aksen.
// "Pasar Desa" -> ["Pasar ", "Desa"], "AsliSini" -> ["Asli", "Sini"]
export const splitBrand = (name: string): [string, string] => {
  const words = name.trim().split(/\s+/);

  if (words.length > 1) {
    return [`${words.slice(0, -1).join(" ")} `, words[words.length - 1]];
  }

  const cut = Math.ceil(name.length / 2);
  return [name.slice(0, cut), name.slice(cut)];
};
