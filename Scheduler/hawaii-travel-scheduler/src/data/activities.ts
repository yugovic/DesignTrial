export interface Activity {
  id: string;
  name: string;
  category: 'beach' | 'nature' | 'cultural' | 'adventure' | 'dining' | 'shopping';
  duration: number; // minutes
  imageUrl: string;
  description: string;
  location: string;
  price: number;
  openTime: string;
  closeTime: string;
  rating: number;
  popularity: number;
}

export const activities: Activity[] = [
  {
    id: '1',
    name: 'ダイヤモンドヘッド ハイキング',
    category: 'nature',
    duration: 120,
    imageUrl: 'https://images.unsplash.com/photo-1598135753163-6167c1a1ad65?w=800&q=80',
    description: 'オアフ島のシンボル的存在。頂上からはワイキキビーチと太平洋の絶景を一望できます。',
    location: 'Diamond Head State Monument',
    price: 5,
    openTime: '06:00',
    closeTime: '18:00',
    rating: 4.7,
    popularity: 95
  },
  {
    id: '2',
    name: 'ハナウマ湾 シュノーケリング',
    category: 'beach',
    duration: 240,
    imageUrl: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80',
    description: '透明度の高い海で熱帯魚と泳ぐ最高の体験。自然保護区で多様な海洋生物を観察できます。',
    location: 'Hanauma Bay Nature Preserve',
    price: 25,
    openTime: '06:45',
    closeTime: '16:00',
    rating: 4.8,
    popularity: 90
  },
  {
    id: '3',
    name: 'ポリネシア文化センター',
    category: 'cultural',
    duration: 360,
    imageUrl: 'https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=800&q=80',
    description: 'ポリネシアの島々の文化と伝統を体験。迫力のファイヤーショーは必見です。',
    location: 'Laie',
    price: 89,
    openTime: '12:00',
    closeTime: '21:00',
    rating: 4.5,
    popularity: 85
  },
  {
    id: '4',
    name: 'ワイキキビーチ サーフィンレッスン',
    category: 'adventure',
    duration: 120,
    imageUrl: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=800&q=80',
    description: '初心者でも安心のサーフィンレッスン。ハワイの波を体感しましょう。',
    location: 'Waikiki Beach',
    price: 75,
    openTime: '08:00',
    closeTime: '17:00',
    rating: 4.6,
    popularity: 88
  },
  {
    id: '5',
    name: 'レナーズ ベーカリー',
    category: 'dining',
    duration: 60,
    imageUrl: 'https://images.unsplash.com/photo-1558366810-d5c4c7c73763?w=800&q=80',
    description: '有名なマラサダ（揚げドーナツ）の老舗。できたてのマラサダは絶品です。',
    location: 'Kapahulu',
    price: 15,
    openTime: '05:30',
    closeTime: '22:00',
    rating: 4.7,
    popularity: 92
  },
  {
    id: '6',
    name: 'アラモアナセンター',
    category: 'shopping',
    duration: 180,
    imageUrl: 'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?w=800&q=80',
    description: 'ハワイ最大のショッピングセンター。350以上の店舗とレストランが集結。',
    location: 'Ala Moana',
    price: 0,
    openTime: '09:30',
    closeTime: '21:00',
    rating: 4.4,
    popularity: 87
  },
  {
    id: '7',
    name: 'パールハーバー 歴史ツアー',
    category: 'cultural',
    duration: 240,
    imageUrl: 'https://images.unsplash.com/photo-1590012314607-cda9d9b699ae?w=800&q=80',
    description: '第二次世界大戦の歴史を学ぶ重要な場所。アリゾナ記念館は必見です。',
    location: 'Pearl Harbor',
    price: 35,
    openTime: '07:00',
    closeTime: '17:00',
    rating: 4.8,
    popularity: 93
  },
  {
    id: '8',
    name: 'ラニカイビーチ',
    category: 'beach',
    duration: 180,
    imageUrl: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&q=80',
    description: '「天国の海」と呼ばれる美しいビーチ。白い砂浜とターコイズブルーの海が魅力。',
    location: 'Kailua',
    price: 0,
    openTime: '00:00',
    closeTime: '23:59',
    rating: 4.9,
    popularity: 96
  },
  {
    id: '9',
    name: 'マノアの滝 ハイキング',
    category: 'nature',
    duration: 90,
    imageUrl: 'https://images.unsplash.com/photo-1605988446852-39f4f6c0a6d4?w=800&q=80',
    description: '熱帯雨林を通る人気のハイキングコース。滝壺での水浴びも楽しめます。',
    location: 'Manoa Valley',
    price: 5,
    openTime: '07:30',
    closeTime: '18:00',
    rating: 4.3,
    popularity: 75
  },
  {
    id: '10',
    name: 'デュークス ワイキキ',
    category: 'dining',
    duration: 90,
    imageUrl: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&q=80',
    description: 'ビーチフロントの人気レストラン。フラダンスショーとサンセットが楽しめます。',
    location: 'Waikiki Beach',
    price: 45,
    openTime: '07:00',
    closeTime: '22:00',
    rating: 4.5,
    popularity: 89
  },
  {
    id: '11',
    name: 'ジップライン アドベンチャー',
    category: 'adventure',
    duration: 150,
    imageUrl: 'https://images.unsplash.com/photo-1540324155974-7523202daa3f?w=800&q=80',
    description: '熱帯雨林の上空を滑空するスリル満点のアクティビティ。絶景も楽しめます。',
    location: 'Kualoa Ranch',
    price: 139,
    openTime: '08:00',
    closeTime: '17:00',
    rating: 4.7,
    popularity: 82
  },
  {
    id: '12',
    name: 'ホノルル美術館',
    category: 'cultural',
    duration: 120,
    imageUrl: 'https://images.unsplash.com/photo-1554907984-15263bfd63bd?w=800&q=80',
    description: 'アジア・太平洋地域の芸術品を中心とした充実のコレクション。',
    location: 'Downtown Honolulu',
    price: 20,
    openTime: '10:00',
    closeTime: '18:00',
    rating: 4.4,
    popularity: 65
  }
];