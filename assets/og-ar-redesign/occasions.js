(() => {
 const edits = {
 "love": [
  "أرسل هدية لحبيبتك",
  201,
  79,
  179,
  196,
  110,
  117,
  183
 ],
 "mom": [
  "فاجئ والدتك وأنت خارج تركيا",
  103,
  136,
  144,
  175,
  173,
  115
 ],
 "father": [
  "هدايا للأب",
  177,
  111,
  76,
  97,
  132,
  72
 ],
 "couple": [
  "هدايا للزوج والزوجة",
  79,
  167,
  98,
  99,
  109,
  201
 ],
 "birthday": [
  "هدايا أعياد الميلاد",
  199,
  171,
  145,
  174,
  200,
  140
 ],
 "sorry": [
  "اعتذر بطريقة مميزة",
  119,
  112,
  181,
  120,
  104,
  115
 ],
 "surprise": [
  "هدايا المفاجآت",
  195,
  121,
  137,
  143,
  124,
  73
 ],
 "abroad": [
  "إرسال هدية من خارج تركيا",
  107,
  182,
  109,
  172,
  127,
  123,
  145
 ]
};
 window.giftSelections = products => Object.entries(edits).flatMap(([key,[title,...ids]])=>{
   const available=ids.map(id=>products.find(p=>Number(p.id)===id&&p.orderable!==false&&p.hasImage&&p.stockQuantity>0)).filter(Boolean);
   return available.length ? [{key,title,available}] : [];
 });
})();
