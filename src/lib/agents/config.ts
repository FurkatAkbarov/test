// Описание агентов для UI (безопасно для клиента — без промптов и инструментов).
import type { AgentType } from "@/types/database";

export type AgentMeta = {
  id: AgentType;
  name: string;
  role: string;
  description: string;
  enabled: boolean;
  suggestions: string[];
};

export const AGENTS: AgentMeta[] = [
  {
    id: "broker",
    name: "Асель",
    role: "Менеджер по брокеражу",
    description: "Подбирает свободные помещения под заявки, считает аренду и пишет коммерческие предложения.",
    enabled: true,
    suggestions: [
      "Подбери площадь под кофейню 40 квадратов и напиши КП по последней заявке",
      "Какие у нас новые заявки на аренду?",
      "Покажи все свободные помещения и посчитай потенциальный доход в месяц",
      "Что можем предложить салону красоты на 75 м²?",
    ],
  },
  {
    id: "facility",
    name: "Бауыржан",
    role: "Клининг и АХЧ",
    description: "Разбирает заявки и жалобы, назначает дежурных, составляет чек-листы и сводки за смену.",
    enabled: true,
    suggestions: [
      "Сводка невыполненных заявок на сейчас",
      "В мужском туалете на 1 этаже нет воды, посетители жалуются",
      "Составь чек-лист вечерней уборки фудкорта",
      "Назначь ответственного по заявке про сигнализацию в 207",
    ],
  },
  { id: "lawyer", name: "Мадина", role: "Юрист", description: "Договоры аренды, допсоглашения, претензии.", enabled: false, suggestions: [] },
  { id: "accountant", name: "Ерлан", role: "Бухгалтер", description: "Должники, пеня, напоминания, сводки поступлений.", enabled: false, suggestions: [] },
  { id: "hr", name: "Жанна", role: "HR-менеджер", description: "Вакансии, графики смен, собеседования.", enabled: false, suggestions: [] },
];

export const getAgent = (id: string) => AGENTS.find((a) => a.id === id);
