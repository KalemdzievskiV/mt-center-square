import type { Locale } from "./config";

const mk = {
  nav: {
    home: "Дома",
    rooms: "Апартмани",
    gallery: "Галерија",
    contact: "Контакт",
    bookNow: "Резервирај",
  },
  hero: {
    scroll: "Разгледај",
    cta: "Види апартмани",
    ctaSecondary: "Контактирај нè",
  },
  rates: {
    title: "Ценовник",
    subtitle: "Транспарентни цени, без скриени трошоци.",
    fourHours: "4 часа",
    overnight: "Ноќевање",
    twentyFourHours: "24 часа",
    from: "од",
    perStay: "по престој",
    currency: "ден.",
    unavailable: "Цена на барање",
    note: "Цените се по апартман. Плаќањето е во готово при пристигнување.",
  },
  rooms: {
    title: "Нашите апартмани",
    subtitle: "Секој апартман е опремен за удобен престој во центарот.",
    viewDetails: "Детали",
    capacity: "Гости",
    size: "Површина",
    amenities: "Содржини",
    noRooms: "Апартманите се ажурираат. Ве молиме проверете подоцна.",
    backToRooms: "Назад кон апартманите",
    gallery: "Фотографии",
    person: "гости",
  },
  gallery: {
    title: "Галерија",
    subtitle: "Погледнете го просторот пред да пристигнете.",
    empty: "Наскоро ќе додадеме фотографии.",
    close: "Затвори",
    previous: "Претходна",
    next: "Следна",
  },
  contact: {
    title: "Контакт",
    subtitle: "Резервациите се прават директно, преку телефон или порака.",
    phone: "Телефон",
    email: "Е-пошта",
    address: "Адреса",
    checkIn: "Пристигнување",
    checkOut: "Заминување",
    callUs: "Јавете се",
    follow: "Следете нè",
    howToBook: "Како да резервирате",
    howToBookBody:
      "Јавете се или пишете ни порака на Facebook или Instagram. Ќе ја потврдиме достапноста веднаш. Плаќањето е во готово при пристигнување.",
  },
  amenities: {
    wifi: "Бесплатен Wi-Fi",
    ac: "Клима уред",
    tv: "Телевизор",
    kitchen: "Кујна",
    terrace: "Тераса",
    privateBathroom: "Сопствено бањо",
    parking: "Паркинг",
    petFriendly: "Дозволени миленици",
    heating: "Греење",
    workspace: "Работен простор",
  },
  footer: {
    rights: "Сите права задржани.",
    builtIn: "Скопје, Северна Македонија",
  },
  common: {
    languageSwitch: "Смени јазик",
    menu: "Мени",
  },
};

type Dictionary = typeof mk;

const en: Dictionary = {
  nav: {
    home: "Home",
    rooms: "Apartments",
    gallery: "Gallery",
    contact: "Contact",
    bookNow: "Book now",
  },
  hero: {
    scroll: "Explore",
    cta: "View apartments",
    ctaSecondary: "Get in touch",
  },
  rates: {
    title: "Rates",
    subtitle: "Transparent pricing, no hidden costs.",
    fourHours: "4 hours",
    overnight: "Overnight",
    twentyFourHours: "24 hours",
    from: "from",
    perStay: "per stay",
    currency: "MKD",
    unavailable: "Price on request",
    note: "Rates are per apartment. Payment is in cash on arrival.",
  },
  rooms: {
    title: "Our apartments",
    subtitle: "Every apartment is equipped for a comfortable stay downtown.",
    viewDetails: "View details",
    capacity: "Guests",
    size: "Size",
    amenities: "Amenities",
    noRooms: "Apartments are being updated. Please check back shortly.",
    backToRooms: "Back to apartments",
    gallery: "Photos",
    person: "guests",
  },
  gallery: {
    title: "Gallery",
    subtitle: "See the space before you arrive.",
    empty: "Photographs coming soon.",
    close: "Close",
    previous: "Previous",
    next: "Next",
  },
  contact: {
    title: "Contact",
    subtitle: "Reservations are made directly, by phone or message.",
    phone: "Phone",
    email: "Email",
    address: "Address",
    checkIn: "Check-in",
    checkOut: "Check-out",
    callUs: "Call us",
    follow: "Follow us",
    howToBook: "How to book",
    howToBookBody:
      "Call us or send a message on Facebook or Instagram. We confirm availability straight away. Payment is in cash on arrival.",
  },
  amenities: {
    wifi: "Free Wi-Fi",
    ac: "Air conditioning",
    tv: "Flat-screen TV",
    kitchen: "Kitchen",
    terrace: "Terrace",
    privateBathroom: "Private bathroom",
    parking: "Parking",
    petFriendly: "Pet friendly",
    heating: "Heating",
    workspace: "Workspace",
  },
  footer: {
    rights: "All rights reserved.",
    builtIn: "Skopje, North Macedonia",
  },
  common: {
    languageSwitch: "Switch language",
    menu: "Menu",
  },
};

const dictionaries: Record<Locale, Dictionary> = { mk, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export type { Dictionary };

/** Amenity keys the admin panel offers, in display order. */
export const AMENITY_KEYS = Object.keys(mk.amenities) as Array<
  keyof Dictionary["amenities"]
>;
