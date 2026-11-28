// Статический контент сайта. TODO: уточнить реальные адрес и телефоны ТРЦ.
// Акции позже можно вынести в таблицу `promotions` (админка, Этап 3+).

export const MALL = {
  name: "ТРЦ «Коктал»",
  city: "Астана",
  address: "г. Астана, Есильский район", // TODO: точный адрес
  hours: "Ежедневно 10:00–22:00",
  hoursNote: "Супермаркет 08:00–23:00",
  phone: "+7 (7172) 00-00-00", // TODO
  whatsapp: "+7 700 000 00 00", // TODO
  email: "info@koktal.kz", // TODO
  rentEmail: "rent@koktal.kz", // TODO
};

export const CATEGORIES = ["Одежда", "Фудкорт", "Услуги", "Супермаркет", "Развлечения"] as const;

export type Promo = {
  id: string;
  title: string;
  text: string;
  dates: string;
  tag: "Акция" | "Событие" | "Скидки";
};

export const PROMOS: Promo[] = [
  {
    id: "black-friday",
    title: "Чёрная пятница в «Коктале»",
    text: "Скидки до 50% в магазинах одежды и обуви: Steppe Wear, Qadam, Urban Saryarka.",
    dates: "27–30 ноября",
    tag: "Скидки",
  },
  {
    id: "new-year-fair",
    title: "Новогодняя ярмарка",
    text: "Подарки от местных мастеров, мастер-классы и фотозона с Аязом на 1 этаже.",
    dates: "15–31 декабря",
    tag: "Событие",
  },
  {
    id: "balapan-birthday",
    title: "День рождения в «Балапан Парке»",
    text: "При бронировании праздника до 20 декабря — второй час игр в подарок.",
    dates: "до 20 декабря",
    tag: "Акция",
  },
];
