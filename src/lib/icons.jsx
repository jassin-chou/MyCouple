// 線條圖示（lucide）：打卡項目、願望清單、記事本用。資料庫存名稱字串
import {
  Heart, HeartHandshake, MessageCircleHeart, Phone, Smartphone, Mail, Send, Gift, Flower2, Sparkles, Star, Smile, Laugh, HandHeart,
  Utensils, ChefHat, Coffee, CupSoda, Pizza, Soup, Salad, Apple, IceCreamCone, CakeSlice, Croissant, Cookie, Wine, Beer, Popcorn, Sandwich, Fish,
  Dumbbell, Footprints, Bike, Waves, Mountain, Trophy, Medal, Target, Timer, Bed, Moon, Sun, Droplets, Pill, Brain, Leaf, Sprout,
  BookOpen, PenLine, GraduationCap, Briefcase, Laptop, Languages, Music, Guitar, Mic, Headphones, Camera, Film, Tv, Gamepad2, Palette, Brush,
  House, Sofa, Bath, Shirt, Scissors, Trash2, ShoppingCart, Wallet, PiggyBank, Dog, Cat, PawPrint, Baby, Car, Bus, TrainFront, Plane, Ship,
  MapPin, Map, Compass, Globe, Tent, TreePalm, Trees, Castle, Landmark, Store, Ticket, PartyPopper, Snowflake, Umbrella, Rainbow, Cloud,
  Gem, Glasses, Rocket, Flag, Bookmark, Calendar, Clock, Infinity as InfinityIcon, KeyRound, Lightbulb, StickyNote, NotebookPen, Ellipsis,
} from 'lucide-react';

export const ICONS = {
  heart: Heart, handshake: HeartHandshake, 'msg-heart': MessageCircleHeart, phone: Phone, smartphone: Smartphone, mail: Mail, send: Send,
  gift: Gift, flower: Flower2, sparkles: Sparkles, star: Star, smile: Smile, laugh: Laugh, 'hand-heart': HandHeart,
  utensils: Utensils, chef: ChefHat, coffee: Coffee, boba: CupSoda, pizza: Pizza, soup: Soup, salad: Salad, apple: Apple,
  'ice-cream': IceCreamCone, cake: CakeSlice, croissant: Croissant, cookie: Cookie, wine: Wine, beer: Beer, popcorn: Popcorn, sandwich: Sandwich, fish: Fish,
  dumbbell: Dumbbell, footprints: Footprints, bike: Bike, waves: Waves, mountain: Mountain, trophy: Trophy, medal: Medal, target: Target,
  timer: Timer, bed: Bed, moon: Moon, sun: Sun, droplets: Droplets, pill: Pill, brain: Brain, leaf: Leaf, sprout: Sprout,
  book: BookOpen, pen: PenLine, graduation: GraduationCap, briefcase: Briefcase, laptop: Laptop, languages: Languages,
  music: Music, guitar: Guitar, mic: Mic, headphones: Headphones, camera: Camera, film: Film, tv: Tv, game: Gamepad2, palette: Palette, brush: Brush,
  house: House, sofa: Sofa, bath: Bath, shirt: Shirt, scissors: Scissors, trash: Trash2, cart: ShoppingCart, wallet: Wallet, piggy: PiggyBank,
  dog: Dog, cat: Cat, paw: PawPrint, baby: Baby, car: Car, bus: Bus, train: TrainFront, plane: Plane, ship: Ship,
  pin: MapPin, map: Map, compass: Compass, globe: Globe, tent: Tent, palm: TreePalm, trees: Trees, castle: Castle, landmark: Landmark,
  store: Store, ticket: Ticket, party: PartyPopper, snow: Snowflake, umbrella: Umbrella, rainbow: Rainbow, cloud: Cloud,
  gem: Gem, glasses: Glasses, rocket: Rocket, flag: Flag, bookmark: Bookmark, calendar: Calendar, clock: Clock, infinity: InfinityIcon,
  key: KeyRound, idea: Lightbulb, note: StickyNote, notebook: NotebookPen, more: Ellipsis,
};

export const ICON_GROUPS = [
  ['愛情', ['heart', 'handshake', 'msg-heart', 'hand-heart', 'phone', 'smartphone', 'mail', 'send', 'gift', 'flower', 'sparkles', 'star', 'smile', 'laugh', 'gem', 'infinity', 'key']],
  ['美食', ['utensils', 'chef', 'coffee', 'boba', 'pizza', 'soup', 'salad', 'sandwich', 'fish', 'apple', 'ice-cream', 'cake', 'croissant', 'cookie', 'popcorn', 'wine', 'beer']],
  ['健康', ['dumbbell', 'footprints', 'bike', 'waves', 'mountain', 'trophy', 'medal', 'target', 'timer', 'bed', 'moon', 'sun', 'droplets', 'pill', 'brain', 'leaf', 'sprout']],
  ['學習興趣', ['book', 'pen', 'graduation', 'briefcase', 'laptop', 'languages', 'music', 'guitar', 'mic', 'headphones', 'camera', 'film', 'tv', 'game', 'palette', 'brush', 'idea']],
  ['生活', ['house', 'sofa', 'bath', 'shirt', 'scissors', 'trash', 'cart', 'wallet', 'piggy', 'dog', 'cat', 'paw', 'baby', 'calendar', 'clock', 'note', 'notebook']],
  ['出遊', ['pin', 'map', 'compass', 'globe', 'plane', 'train', 'bus', 'car', 'ship', 'tent', 'palm', 'trees', 'castle', 'landmark', 'store', 'ticket', 'party', 'snow', 'umbrella', 'rainbow', 'cloud', 'rocket', 'flag', 'bookmark', 'glasses', 'more']],
];

export function Icon({ name, size = '1em', strokeWidth = 2.3 }) {
  const C = ICONS[name] || Heart;
  return <C size={size} strokeWidth={strokeWidth} />;
}
