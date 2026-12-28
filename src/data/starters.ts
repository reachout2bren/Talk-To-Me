// Starter content: one short A1 story and one café dialogue per language.
// Every pack has the same lines in the same order, so any pack can act as the
// translation of any other. To add a language, copy a pack and keep the order.
//
// STATUS: machine-written, not yet checked by native speakers. Corrections are
// very welcome; see CONTRIBUTING.md.

export interface Starter {
  /** Story title */
  title: string;
  /** 7 story sentences */
  story: string[];
  /** 10 dialogue lines. Even lines are the tutor, odd lines the learner. */
  cafe: string[];
}

const pack = (title: string, story: string, cafe: string): Starter => ({
  title,
  story: story.trim().split('\n').map((s) => s.trim()),
  cafe: cafe.trim().split('\n').map((s) => s.trim()),
});

export const STARTERS: Record<string, Starter> = {
  en: pack('A new friend', `
    Today is Saturday.
    Ana goes to the market with her brother.
    They buy bread, apples and cheese.
    A small dog follows them.
    The dog is hungry.
    Ana gives the dog a piece of bread.
    Now the dog is their friend.`, `
    Hello! What would you like?
    A coffee, please.
    With milk?
    Yes, a little milk.
    Anything else?
    Do you have bread?
    Yes, it is very fresh.
    Great! How much is it?
    Five, please.
    Here you are. Thank you!`),
  es: pack('Un nuevo amigo', `
    Hoy es sábado.
    Ana va al mercado con su hermano.
    Compran pan, manzanas y queso.
    Un perro pequeño los sigue.
    El perro tiene hambre.
    Ana le da al perro un trozo de pan.
    Ahora el perro es su amigo.`, `
    ¡Hola! ¿Qué desea?
    Un café, por favor.
    ¿Con leche?
    Sí, un poco de leche.
    ¿Algo más?
    ¿Tiene pan?
    Sí, está muy fresco.
    ¡Genial! ¿Cuánto cuesta?
    Cinco, por favor.
    Aquí tiene. ¡Gracias!`),
  fr: pack('Un nouvel ami', `
    Aujourd'hui, c'est samedi.
    Ana va au marché avec son frère.
    Ils achètent du pain, des pommes et du fromage.
    Un petit chien les suit.
    Le chien a faim.
    Ana donne un morceau de pain au chien.
    Maintenant, le chien est leur ami.`, `
    Bonjour ! Que désirez-vous ?
    Un café, s'il vous plaît.
    Avec du lait ?
    Oui, un peu de lait.
    Autre chose ?
    Est-ce que vous avez du pain ?
    Oui, il est très frais.
    Super ! C'est combien ?
    Cinq, s'il vous plaît.
    Voilà. Merci !`),
  de: pack('Ein neuer Freund', `
    Heute ist Samstag.
    Ana geht mit ihrem Bruder auf den Markt.
    Sie kaufen Brot, Äpfel und Käse.
    Ein kleiner Hund folgt ihnen.
    Der Hund hat Hunger.
    Ana gibt dem Hund ein Stück Brot.
    Jetzt ist der Hund ihr Freund.`, `
    Hallo! Was möchten Sie?
    Einen Kaffee, bitte.
    Mit Milch?
    Ja, ein bisschen Milch.
    Noch etwas?
    Haben Sie Brot?
    Ja, es ist ganz frisch.
    Super! Wie viel kostet das?
    Fünf, bitte.
    Hier, bitte. Danke!`),
  it: pack('Un nuovo amico', `
    Oggi è sabato.
    Ana va al mercato con suo fratello.
    Comprano pane, mele e formaggio.
    Un piccolo cane li segue.
    Il cane ha fame.
    Ana dà al cane un pezzo di pane.
    Adesso il cane è il loro amico.`, `
    Buongiorno! Che cosa desidera?
    Un caffè, per favore.
    Con latte?
    Sì, un po' di latte.
    Qualcos'altro?
    Avete del pane?
    Sì, è molto fresco.
    Ottimo! Quanto costa?
    Cinque, per favore.
    Ecco a lei. Grazie!`),
  pt: pack('Um novo amigo', `
    Hoje é sábado.
    A Ana vai ao mercado com o irmão.
    Eles compram pão, maçãs e queijo.
    Um cachorro pequeno segue os dois.
    O cachorro está com fome.
    A Ana dá um pedaço de pão ao cachorro.
    Agora o cachorro é amigo deles.`, `
    Olá! O que você deseja?
    Um café, por favor.
    Com leite?
    Sim, um pouco de leite.
    Mais alguma coisa?
    Você tem pão?
    Sim, está bem fresco.
    Ótimo! Quanto custa?
    Cinco, por favor.
    Aqui está. Obrigado!`),
  nl: pack('Een nieuwe vriend', `
    Vandaag is het zaterdag.
    Ana gaat met haar broer naar de markt.
    Ze kopen brood, appels en kaas.
    Een kleine hond volgt hen.
    De hond heeft honger.
    Ana geeft de hond een stuk brood.
    Nu is de hond hun vriend.`, `
    Hallo! Wat wilt u?
    Een koffie, alstublieft.
    Met melk?
    Ja, een beetje melk.
    Nog iets anders?
    Heeft u brood?
    Ja, het is heel vers.
    Mooi! Hoeveel kost het?
    Vijf, alstublieft.
    Alstublieft. Dank u wel!`),
  sv: pack('En ny vän', `
    Idag är det lördag.
    Ana går till marknaden med sin bror.
    De köper bröd, äpplen och ost.
    En liten hund följer efter dem.
    Hunden är hungrig.
    Ana ger hunden en bit bröd.
    Nu är hunden deras vän.`, `
    Hej! Vad vill du ha?
    En kaffe, tack.
    Med mjölk?
    Ja, lite mjölk.
    Något annat?
    Har ni bröd?
    Ja, det är väldigt färskt.
    Bra! Vad kostar det?
    Fem, tack.
    Varsågod. Tack så mycket!`),
  da: pack('En ny ven', `
    I dag er det lørdag.
    Ana går på markedet med sin bror.
    De køber brød, æbler og ost.
    En lille hund følger efter dem.
    Hunden er sulten.
    Ana giver hunden et stykke brød.
    Nu er hunden deres ven.`, `
    Hej! Hvad kunne du tænke dig?
    En kaffe, tak.
    Med mælk?
    Ja, lidt mælk.
    Ellers andet?
    Har I brød?
    Ja, det er meget friskt.
    Dejligt! Hvad koster det?
    Fem, tak.
    Værsgo. Mange tak!`),
  no: pack('En ny venn', `
    I dag er det lørdag.
    Ana går på markedet med broren sin.
    De kjøper brød, epler og ost.
    En liten hund følger etter dem.
    Hunden er sulten.
    Ana gir hunden et stykke brød.
    Nå er hunden vennen deres.`, `
    Hei! Hva vil du ha?
    En kaffe, takk.
    Med melk?
    Ja, litt melk.
    Noe annet?
    Har dere brød?
    Ja, det er veldig ferskt.
    Flott! Hva koster det?
    Fem, takk.
    Vær så god. Tusen takk!`),
  fi: pack('Uusi ystävä', `
    Tänään on lauantai.
    Ana menee torille veljensä kanssa.
    He ostavat leipää, omenoita ja juustoa.
    Pieni koira seuraa heitä.
    Koiralla on nälkä.
    Ana antaa koiralle palan leipää.
    Nyt koira on heidän ystävänsä.`, `
    Hei! Mitä saisi olla?
    Yksi kahvi, kiitos.
    Maidolla?
    Kyllä, vähän maitoa.
    Tuleeko muuta?
    Onko teillä leipää?
    On, se on hyvin tuoretta.
    Hienoa! Paljonko se maksaa?
    Viisi, kiitos.
    Ole hyvä. Kiitos!`),
  pl: pack('Nowy przyjaciel', `
    Dzisiaj jest sobota.
    Ana idzie na targ ze swoim bratem.
    Kupują chleb, jabłka i ser.
    Idzie za nimi mały pies.
    Pies jest głodny.
    Ana daje psu kawałek chleba.
    Teraz pies jest ich przyjacielem.`, `
    Dzień dobry! Co podać?
    Poproszę kawę.
    Z mlekiem?
    Tak, trochę mleka.
    Coś jeszcze?
    Czy jest chleb?
    Tak, jest bardzo świeży.
    Świetnie! Ile to kosztuje?
    Pięć, proszę.
    Proszę bardzo. Dziękuję!`),
  cs: pack('Nový kamarád', `
    Dnes je sobota.
    Ana jde na trh se svým bratrem.
    Kupují chléb, jablka a sýr.
    Jde za nimi malý pes.
    Pes má hlad.
    Ana dává psovi kousek chleba.
    Teď je pes jejich kamarád.`, `
    Dobrý den! Co si dáte?
    Kávu, prosím.
    S mlékem?
    Ano, trochu mléka.
    Ještě něco?
    Máte chléb?
    Ano, je velmi čerstvý.
    Skvělé! Kolik to stojí?
    Pět, prosím.
    Tady to je. Děkuji!`),
  uk: pack('Новий друг', `
    Сьогодні субота.
    Ана йде на ринок зі своїм братом.
    Вони купують хліб, яблука і сир.
    За ними йде маленький собака.
    Собака голодний.
    Ана дає собаці шматок хліба.
    Тепер собака їхній друг.`, `
    Добрий день! Що бажаєте?
    Каву, будь ласка.
    З молоком?
    Так, трохи молока.
    Щось іще?
    У вас є хліб?
    Так, він дуже свіжий.
    Чудово! Скільки це коштує?
    П'ять, будь ласка.
    Ось, прошу. Дякую!`),
  ru: pack('Новый друг', `
    Сегодня суббота.
    Ана идёт на рынок со своим братом.
    Они покупают хлеб, яблоки и сыр.
    За ними идёт маленькая собака.
    Собака голодная.
    Ана даёт собаке кусок хлеба.
    Теперь собака их друг.`, `
    Здравствуйте! Что вы хотите?
    Кофе, пожалуйста.
    С молоком?
    Да, немного молока.
    Что-нибудь ещё?
    У вас есть хлеб?
    Да, он очень свежий.
    Отлично! Сколько это стоит?
    Пять, пожалуйста.
    Вот, возьмите. Спасибо!`),
  ro: pack('Un prieten nou', `
    Astăzi este sâmbătă.
    Ana merge la piață cu fratele ei.
    Ei cumpără pâine, mere și brânză.
    Un câine mic îi urmează.
    Câinelui îi este foame.
    Ana îi dă câinelui o bucată de pâine.
    Acum câinele este prietenul lor.`, `
    Bună ziua! Ce doriți?
    O cafea, vă rog.
    Cu lapte?
    Da, puțin lapte.
    Altceva?
    Aveți pâine?
    Da, este foarte proaspătă.
    Grozav! Cât costă?
    Cinci, vă rog.
    Poftiți. Mulțumesc!`),
  hu: pack('Egy új barát', `
    Ma szombat van.
    Ana a testvérével a piacra megy.
    Kenyeret, almát és sajtot vesznek.
    Egy kis kutya követi őket.
    A kutya éhes.
    Ana ad a kutyának egy darab kenyeret.
    Most már a kutya a barátjuk.`, `
    Jó napot! Mit kér?
    Egy kávét kérek.
    Tejjel?
    Igen, egy kis tejjel.
    Még valamit?
    Van kenyér?
    Igen, nagyon friss.
    Remek! Mennyibe kerül?
    Öt lesz.
    Tessék. Köszönöm!`),
  el: pack('Ένας νέος φίλος', `
    Σήμερα είναι Σάββατο.
    Η Άνα πηγαίνει στην αγορά με τον αδελφό της.
    Αγοράζουν ψωμί, μήλα και τυρί.
    Ένας μικρός σκύλος τους ακολουθεί.
    Ο σκύλος πεινάει.
    Η Άνα δίνει στον σκύλο ένα κομμάτι ψωμί.
    Τώρα ο σκύλος είναι φίλος τους.`, `
    Γεια σας! Τι θα θέλατε;
    Έναν καφέ, παρακαλώ.
    Με γάλα;
    Ναι, λίγο γάλα.
    Κάτι άλλο;
    Έχετε ψωμί;
    Ναι, είναι πολύ φρέσκο.
    Ωραία! Πόσο κάνει;
    Πέντε, παρακαλώ.
    Ορίστε. Ευχαριστώ!`),
  tr: pack('Yeni bir arkadaş', `
    Bugün cumartesi.
    Ana, erkek kardeşiyle pazara gidiyor.
    Ekmek, elma ve peynir alıyorlar.
    Küçük bir köpek onları takip ediyor.
    Köpek aç.
    Ana köpeğe bir parça ekmek veriyor.
    Şimdi köpek onların arkadaşı.`, `
    Merhaba! Ne istersiniz?
    Bir kahve, lütfen.
    Sütlü mü?
    Evet, biraz süt.
    Başka bir şey?
    Ekmek var mı?
    Evet, çok taze.
    Harika! Ne kadar?
    Beş, lütfen.
    Buyurun. Teşekkürler!`),
  ar: pack('صديق جديد', `
    اليوم هو السبت.
    تذهب آنا إلى السوق مع أخيها.
    يشتريان الخبز والتفاح والجبن.
    يتبعهما كلب صغير.
    الكلب جائع.
    تعطي آنا الكلب قطعة خبز.
    الآن الكلب صديقهما.`, `
    مرحبا! ماذا تريد؟
    قهوة، من فضلك.
    مع الحليب؟
    نعم، قليل من الحليب.
    هل تريد شيئا آخر؟
    هل عندكم خبز؟
    نعم، إنه طازج جدا.
    رائع! كم السعر؟
    خمسة، من فضلك.
    تفضل. شكرا!`),
  he: pack('חבר חדש', `
    היום יום שבת.
    אנה הולכת לשוק עם אחיה.
    הם קונים לחם, תפוחים וגבינה.
    כלב קטן הולך אחריהם.
    הכלב רעב.
    אנה נותנת לכלב חתיכת לחם.
    עכשיו הכלב הוא החבר שלהם.`, `
    שלום! מה תרצו?
    קפה, בבקשה.
    עם חלב?
    כן, קצת חלב.
    עוד משהו?
    יש לכם לחם?
    כן, הוא טרי מאוד.
    מצוין! כמה זה עולה?
    חמש, בבקשה.
    הנה, בבקשה. תודה!`),
  fa: pack('یک دوست جدید', `
    امروز شنبه است.
    آنا با برادرش به بازار می‌رود.
    آنها نان، سیب و پنیر می‌خرند.
    یک سگ کوچک دنبال آنها می‌آید.
    سگ گرسنه است.
    آنا یک تکه نان به سگ می‌دهد.
    حالا سگ دوست آنهاست.`, `
    سلام! چه میل دارید؟
    یک قهوه، لطفاً.
    با شیر؟
    بله، کمی شیر.
    چیز دیگری؟
    نان دارید؟
    بله، خیلی تازه است.
    عالی! قیمتش چند است؟
    پنج، لطفاً.
    بفرمایید. ممنون!`),
  hi: pack('एक नया दोस्त', `
    आज शनिवार है।
    आना अपने भाई के साथ बाज़ार जाती है।
    वे रोटी, सेब और पनीर खरीदते हैं।
    एक छोटा कुत्ता उनके पीछे आता है।
    कुत्ता भूखा है।
    आना कुत्ते को रोटी का एक टुकड़ा देती है।
    अब कुत्ता उनका दोस्त है।`, `
    नमस्ते! आपको क्या चाहिए?
    एक कॉफ़ी, कृपया।
    दूध के साथ?
    हाँ, थोड़ा दूध।
    और कुछ?
    क्या आपके पास रोटी है?
    हाँ, बहुत ताज़ी है।
    बढ़िया! कितने पैसे हुए?
    पाँच, कृपया।
    यह लीजिए। धन्यवाद!`),
  bn: pack('এক নতুন বন্ধু', `
    আজ শনিবার।
    আনা তার ভাইয়ের সঙ্গে বাজারে যায়।
    তারা রুটি, আপেল আর পনির কেনে।
    একটা ছোট কুকুর তাদের পিছনে আসে।
    কুকুরটার খিদে পেয়েছে।
    আনা কুকুরটাকে এক টুকরো রুটি দেয়।
    এখন কুকুরটা তাদের বন্ধু।`, `
    নমস্কার! আপনি কী চান?
    একটা কফি, দয়া করে।
    দুধ দিয়ে?
    হ্যাঁ, একটু দুধ।
    আর কিছু?
    আপনার কাছে রুটি আছে?
    হ্যাঁ, খুব টাটকা।
    দারুণ! দাম কত?
    পাঁচ, দয়া করে।
    এই নিন। ধন্যবাদ!`),
  id: pack('Teman baru', `
    Hari ini hari Sabtu.
    Ana pergi ke pasar dengan saudara laki-lakinya.
    Mereka membeli roti, apel, dan keju.
    Seekor anjing kecil mengikuti mereka.
    Anjing itu lapar.
    Ana memberi anjing itu sepotong roti.
    Sekarang anjing itu teman mereka.`, `
    Halo! Mau pesan apa?
    Satu kopi, tolong.
    Pakai susu?
    Ya, sedikit susu.
    Ada lagi?
    Apakah ada roti?
    Ada, masih sangat segar.
    Bagus! Berapa harganya?
    Lima, ya.
    Ini uangnya. Terima kasih!`),
  tl: pack('Isang bagong kaibigan', `
    Sabado ngayon.
    Pumunta si Ana sa palengke kasama ang kapatid niyang lalaki.
    Bumili sila ng tinapay, mansanas, at keso.
    Sinundan sila ng isang maliit na aso.
    Gutom ang aso.
    Binigyan ni Ana ang aso ng isang piraso ng tinapay.
    Ngayon, kaibigan na nila ang aso.`, `
    Kumusta! Ano po ang gusto ninyo?
    Isang kape po.
    May gatas po ba?
    Opo, kaunting gatas.
    May iba pa po ba?
    Mayroon po ba kayong tinapay?
    Opo, sariwang-sariwa po.
    Ang galing! Magkano po?
    Lima po.
    Heto po. Salamat!`),
  vi: pack('Một người bạn mới', `
    Hôm nay là thứ Bảy.
    Ana đi chợ với anh trai.
    Họ mua bánh mì, táo và phô mai.
    Một con chó nhỏ đi theo họ.
    Con chó đói bụng.
    Ana cho con chó một miếng bánh mì.
    Bây giờ con chó là bạn của họ.`, `
    Xin chào! Bạn muốn dùng gì?
    Cho tôi một cà phê.
    Có sữa không?
    Có, một chút sữa.
    Còn gì nữa không?
    Ở đây có bánh mì không?
    Có, rất tươi.
    Tuyệt! Bao nhiêu tiền?
    Năm nhé.
    Đây ạ. Cảm ơn!`),
  th: pack('เพื่อนใหม่', `
    วันนี้วันเสาร์
    อานาไปตลาดกับพี่ชาย
    พวกเขาซื้อขนมปัง แอปเปิ้ล และชีส
    หมาตัวเล็กเดินตามพวกเขา
    หมาหิว
    อานาให้ขนมปังหมาหนึ่งชิ้น
    ตอนนี้หมาเป็นเพื่อนของพวกเขา`, `
    สวัสดี รับอะไรดี
    ขอกาแฟหนึ่งแก้ว
    ใส่นมไหม
    ใส่นมนิดหน่อย
    รับอะไรอีกไหม
    มีขนมปังไหม
    มี สดมาก
    ดีเลย ราคาเท่าไหร่
    ห้า
    นี่เงิน ขอบคุณ`),
  zh: pack('新朋友', `
    今天是星期六。
    安娜和她的哥哥去市场。
    他们买面包、苹果和奶酪。
    一只小狗跟着他们。
    小狗饿了。
    安娜给小狗一块面包。
    现在小狗是他们的朋友。`, `
    你好！你想要什么？
    请给我一杯咖啡。
    要加牛奶吗？
    要，加一点牛奶。
    还要别的吗？
    你们有面包吗？
    有，很新鲜。
    太好了！多少钱？
    五块。
    给你。谢谢！`),
  ja: pack('新しい友だち', `
    今日は土曜日です。
    アナはお兄さんと市場に行きます。
    二人はパンとりんごとチーズを買います。
    小さい犬がついてきます。
    犬はおなかがすいています。
    アナは犬にパンを一切れあげます。
    今、犬は二人の友だちです。`, `
    いらっしゃいませ。何にしますか？
    コーヒーをお願いします。
    ミルクは入れますか？
    はい、少しお願いします。
    ほかに何かいりますか？
    パンはありますか？
    はい、とても新鮮ですよ。
    いいですね！いくらですか？
    五百円です。
    はい、どうぞ。ありがとうございます！`),
  ko: pack('새 친구', `
    오늘은 토요일이에요.
    아나는 오빠와 시장에 가요.
    두 사람은 빵과 사과와 치즈를 사요.
    작은 개가 따라와요.
    개는 배가 고파요.
    아나는 개에게 빵 한 조각을 줘요.
    이제 개는 두 사람의 친구예요.`, `
    안녕하세요! 뭐 드릴까요?
    커피 한 잔 주세요.
    우유 넣을까요?
    네, 조금만 넣어 주세요.
    더 필요한 거 있으세요?
    빵 있어요?
    네, 아주 신선해요.
    좋아요! 얼마예요?
    오천 원이에요.
    여기 있어요. 감사합니다!`),
  sw: pack('Rafiki mpya', `
    Leo ni Jumamosi.
    Ana anaenda sokoni na kaka yake.
    Wananunua mkate, matofaa na jibini.
    Mbwa mdogo anawafuata.
    Mbwa ana njaa.
    Ana anampa mbwa kipande cha mkate.
    Sasa mbwa ni rafiki yao.`, `
    Habari! Ungependa nini?
    Kahawa moja, tafadhali.
    Na maziwa?
    Ndiyo, maziwa kidogo.
    Kitu kingine?
    Je, mna mkate?
    Ndiyo, ni mkate mpya kabisa.
    Vizuri! Ni bei gani?
    Tano, tafadhali.
    Hii hapa. Asante!`),
};
