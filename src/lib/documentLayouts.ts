/** Макеты шага документов по Figma §05 (Page 1). */

export type DocumentLayoutId = 'ie-ru' | 'ie-foreign' | 'le-ru' | 'le-foreign';

export type DocSlotId =
  | 'p1_photo'
  | 'p1_reg'
  | 'p1_residence'
  | 'p2_photo'
  | 'p2_reg'
  | 'p3_photo'
  | 'p3_reg';

export type DocSlotDef = { id: DocSlotId; title: string };

export type DocSectionDef = {
  title: string;
  slots: DocSlotDef[];
};

export type DocPersonDef = {
  name: string;
  meta: string;
  sections: DocSectionDef[];
};

const PASSPORT_RF = (photo: DocSlotId, reg: DocSlotId): DocSectionDef => ({
  title: 'Паспорт РФ',
  slots: [
    { id: photo, title: 'Разворот с фотографией' },
    { id: reg, title: 'Разворот с регистрацией' },
  ],
});

const PASSPORT_FOREIGN = (photo: DocSlotId): DocSectionDef => ({
  title: 'Паспорт',
  slots: [{ id: photo, title: 'Разворот с фотографией' }],
});

const RESIDENCE = (slot: DocSlotId): DocSectionDef => ({
  title: 'Вид на жительство',
  slots: [{ id: slot, title: 'Разворот с фотографией' }],
});

export const DOCUMENT_LAYOUTS: Record<DocumentLayoutId, DocPersonDef[]> = {
  'ie-ru': [
    {
      name: 'Соколов Илья Андреевич',
      meta: 'ИП · заявитель',
      sections: [PASSPORT_RF('p1_photo', 'p1_reg')],
    },
  ],
  'ie-foreign': [
    {
      name: 'John Smith',
      meta: 'ИП · заявитель',
      sections: [PASSPORT_FOREIGN('p1_photo'), RESIDENCE('p1_residence')],
    },
  ],
  'le-ru': [
    {
      name: 'Соколов Илья Андреевич',
      meta: 'Заявитель · ЕИО · доля 40%',
      sections: [PASSPORT_RF('p1_photo', 'p1_reg')],
    },
    {
      name: 'Иванова Мария Петровна',
      meta: 'Учредитель · доля 35%',
      sections: [PASSPORT_RF('p2_photo', 'p2_reg')],
    },
    {
      name: 'Кузнецов Алексей Сергеевич',
      meta: 'Учредитель · доля 25%',
      sections: [PASSPORT_RF('p3_photo', 'p3_reg')],
    },
  ],
  'le-foreign': [
    {
      name: 'Anna Kowalska',
      meta: 'Заявитель · ЕИО · доля 40%',
      sections: [PASSPORT_FOREIGN('p1_photo'), RESIDENCE('p1_residence')],
    },
    {
      name: 'Петров Николай Игоревич',
      meta: 'Учредитель · доля 35%',
      sections: [PASSPORT_RF('p2_photo', 'p2_reg')],
    },
    {
      name: 'Lee Min-jun',
      meta: 'Учредитель · доля 25%',
      sections: [PASSPORT_FOREIGN('p3_photo')],
    },
  ],
};

export const ALL_DOC_SLOT_IDS: DocSlotId[] = [
  'p1_photo',
  'p1_reg',
  'p1_residence',
  'p2_photo',
  'p2_reg',
  'p3_photo',
  'p3_reg',
];

export function slotsForLayout(layout: DocumentLayoutId): DocSlotId[] {
  return DOCUMENT_LAYOUTS[layout].flatMap((person) =>
    person.sections.flatMap((section) => section.slots.map((s) => s.id)),
  );
}

export const DOCUMENT_LAYOUT_LABELS: Record<DocumentLayoutId, string> = {
  'ie-ru': 'ИП · РФ',
  'ie-foreign': 'ИП · иностранец',
  'le-ru': 'ЮЛ · РФ',
  'le-foreign': 'ЮЛ · иностранец',
};
