import { PrismaClient, Difficulty, Role, User } from '@prisma/client';
import { MeiliSearch } from 'meilisearch';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const MEILI_HOST = process.env.MEILI_HOST || 'http://meilisearch:7700';
const MEILI_KEY =
  process.env.MEILI_MASTER_KEY || 'masterKey123LengthMustBeMoreThan16Chars';

const meili = new MeiliSearch({
  host: MEILI_HOST,
  apiKey: MEILI_KEY,
});

const CATEGORIES_DATA = [
  { name: 'Завтраки', slug: 'breakfast' },
  { name: 'Обед', slug: 'lunch' },
  { name: 'Ужин', slug: 'dinner' },
  { name: 'Десерты', slug: 'dessert' },
  { name: 'Супы', slug: 'soup' },
  { name: 'Напитки', slug: 'drinks' },
];

const USERS_DATA = [
  {
    email: 'gordon@recipex.com',
    name: 'Гордон Рамзи',
    role: Role.ADMIN,
    avatar: 'https://s0.rbk.ru/v6_top_pics/media/img/7/56/347400504215567.webp',
  },
  {
    email: 'jamie@recipex.com',
    name: 'Джейми Оливер',
    role: Role.MODERATOR,
    avatar:
      'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=400',
  },
  {
    email: 'julia@recipex.com',
    name: 'Джулия Чайлд',
    role: Role.USER,
    avatar: 'https://www.labirint.ru/images/news/9790675_1368001043.png',
  },
  {
    email: 'critic@recipex.com',
    name: 'Антон Эго',
    role: Role.USER,
    avatar:
      'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?auto=format&fit=crop&q=80&w=400',
  },
];

const RECIPES_DATA = [
  {
    title: 'Королевский Бенедикт',
    slug: 'royal-benedict',
    categorySlug: 'breakfast',
    image:
      'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&q=80&w=1200',
    description:
      'Классика утренней роскоши. Идеально сваренное яйцо пашот на хрустящем тосте с нежнейшим голландским соусом. Этот завтрак задаст тон всему вашему дню.',
    cookingTime: 25,
    calories: 450,
    difficulty: Difficulty.MEDIUM,
    ingredients: [
      { name: 'Яйца', amount: '2 шт' },
      { name: 'Хлеб для тостов', amount: '2 ломтика' },
      { name: 'Бекон', amount: '4 полоски' },
      { name: 'Масло сливочное', amount: '100 г' },
      { name: 'Лимонный сок', amount: '1 ч.л.' },
    ],
    steps: [
      'Обжарьте бекон до хруста.',
      'Приготовьте соус голландез на водяной бане.',
      'Сварите яйца пашот (ровно 3 минуты в кипящей воде).',
      'Соберите тост: хлеб, бекон, яйцо, обильно полейте соусом.',
    ],
  },
  {
    title: 'Черничные панкейки',
    slug: 'blueberry-pancakes',
    categorySlug: 'breakfast',
    image:
      'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&q=80&w=1200',
    description:
      'Воздушные, как облака, панкейки со свежей черникой и кленовым сиропом. Любимое лакомство для всей семьи в выходной день.',
    cookingTime: 20,
    calories: 380,
    difficulty: Difficulty.EASY,
    ingredients: [
      { name: 'Мука', amount: '200 г' },
      { name: 'Молоко', amount: '250 мл' },
      { name: 'Яйцо', amount: '1 шт' },
      { name: 'Черника', amount: '100 г' },
      { name: 'Кленовый сироп', amount: 'по вкусу' },
    ],
    steps: [
      'Смешайте сухие ингредиенты.',
      'Добавьте молоко и яйцо, взбейте до однородности.',
      'Аккуратно вмешайте ягоды.',
      'Жарьте на сухой сковороде до золотистости.',
    ],
  },
  {
    title: 'Итальянская Карбонара',
    slug: 'italian-carbonara',
    categorySlug: 'lunch',
    image:
      'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&q=80&w=1200',
    description:
      'Никаких сливок! Только настоящий итальянский рецепт: гуанчиале, пекорино, яйца и много черного перца. Вкус Рима у вас на кухне.',
    cookingTime: 30,
    calories: 650,
    difficulty: Difficulty.MEDIUM,
    ingredients: [
      { name: 'Спагетти', amount: '400 г' },
      { name: 'Гуанчиале (или бекон)', amount: '150 г' },
      { name: 'Желтки', amount: '4 шт' },
      { name: 'Сыр Пекорино', amount: '100 г' },
      { name: 'Черный перец', amount: 'много' },
    ],
    steps: [
      'Поставьте вариться пасту.',
      'Обжарьте гуанчиале до прозрачности.',
      'Смешайте желтки с тертым сыром и перцем.',
      'Смешайте горячую пасту с соусом (вне огня!), чтобы яйца превратились в крем.',
    ],
  },
  {
    title: 'Поке с лососем',
    slug: 'salmon-poke',
    categorySlug: 'lunch',
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=1200',
    description:
      'Свежесть в каждой ложке. Гавайское блюдо, покорившее мир. Идеальный баланс белков, жиров и углеводов.',
    cookingTime: 15,
    calories: 420,
    difficulty: Difficulty.EASY,
    ingredients: [
      { name: 'Свежий лосось', amount: '200 г' },
      { name: 'Рис для суши', amount: '150 г' },
      { name: 'Авокадо', amount: '1 шт' },
      { name: 'Бобы эдамаме', amount: '50 г' },
      { name: 'Соус понзу', amount: '30 мл' },
    ],
    steps: [
      'Отварите рис и заправьте рисовым уксусом.',
      'Нарежьте рыбу и авокадо кубиками.',
      'Выложите все ингредиенты сегментами на рис.',
      'Полейте соусом и посыпьте кунжутом.',
    ],
  },
  {
    title: 'Стейк Рибай Premium',
    slug: 'ribeye-steak',
    categorySlug: 'dinner',
    image:
      'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&q=80&w=1200',
    description:
      'Король стейков. Сочный, мраморный кусок говядины, приготовленный до идеальной прожарки Medium Rare с травами и чесноком.',
    cookingTime: 20,
    calories: 800,
    difficulty: Difficulty.HARD,
    ingredients: [
      { name: 'Стейк Рибай', amount: '350 г' },
      { name: 'Розмарин', amount: '2 веточки' },
      { name: 'Чеснок', amount: '3 зубчика' },
      { name: 'Сливочное масло', amount: '50 г' },
      { name: 'Морская соль', amount: 'по вкусу' },
    ],
    steps: [
      'Достаньте мясо из холодильника за час до готовки.',
      'Обжарьте на раскаленной сковороде по 2-3 минуты с каждой стороны.',
      'Добавьте масло, травы и чеснок, поливайте стейк маслом.',
      'Дайте мясу отдохнуть 10 минут перед подачей.',
    ],
  },
  {
    title: 'Утиная грудка с ягодами',
    slug: 'duck-breast',
    categorySlug: 'dinner',
    image:
      'https://zernograd.com/wp-content/uploads/2017/07/utinaya-grudka-s-vishnevym-sousom-1024x613.jpg',
    description:
      'Изысканный ужин ресторанного уровня. Хрустящая кожа, розовое мясо внутри и кисло-сладкий ягодный соус.',
    cookingTime: 40,
    calories: 550,
    difficulty: Difficulty.CHEF_LEVEL,
    ingredients: [
      { name: 'Утиная грудка', amount: '2 шт' },
      { name: 'Брусника', amount: '100 г' },
      { name: 'Мед', amount: '1 ст.л.' },
      { name: 'Красное вино', amount: '50 мл' },
      { name: 'Тимьян', amount: '1 веточка' },
    ],
    steps: [
      'Сделайте надрезы на коже утки.',
      'Жарьте на холодной сковороде кожей вниз, вытапливая жир.',
      'Переверните и доведите до готовности в духовке.',
      'В той же сковороде уварите ягоды с вином и медом.',
    ],
  },
  {
    title: 'Нью-Йоркский Чизкейк',
    slug: 'ny-cheesecake',
    categorySlug: 'dessert',
    image:
      'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&q=80&w=1200',
    description:
      'Плотный, кремовый и невероятно сытный. Классический рецепт, который никогда не выйдет из моды.',
    cookingTime: 90,
    calories: 500,
    difficulty: Difficulty.MEDIUM,
    ingredients: [
      { name: 'Сливочный сыр', amount: '600 г' },
      { name: 'Песочное печенье', amount: '200 г' },
      { name: 'Сливки 33%', amount: '150 мл' },
      { name: 'Яйца', amount: '3 шт' },
      { name: 'Сахар', amount: '150 г' },
    ],
    steps: [
      'Измельчите печенье и смешайте с маслом, утрамбуйте в форму.',
      'Смешайте сыр, сахар и сливки, введите яйца по одному.',
      'Выпекайте на водяной бане при 160 градусах.',
      'Остужайте в выключенной духовке, затем ночь в холодильнике.',
    ],
  },
  {
    title: 'Шоколадный Брауни',
    slug: 'chocolate-brownie',
    categorySlug: 'dessert',
    image:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=1200',
    description:
      'Мега-шоколадный взрыв. Влажная серединка, хрустящая корочка. Лучше всего подавать теплым с шариком ванильного мороженого.',
    cookingTime: 35,
    calories: 450,
    difficulty: Difficulty.EASY,
    ingredients: [
      { name: 'Темный шоколад', amount: '200 г' },
      { name: 'Сливочное масло', amount: '110 г' },
      { name: 'Сахар', amount: '150 г' },
      { name: 'Яйца', amount: '3 шт' },
      { name: 'Мука', amount: '100 г' },
    ],
    steps: [
      'Растопите шоколад с маслом.',
      'Взбейте яйца с сахаром до пены.',
      'Аккуратно соедините смеси и добавьте муку.',
      'Выпекайте 20-25 минут, серединка должна дрожать.',
    ],
  },
  {
    title: 'Том Ям с креветками',
    slug: 'tom-yum',
    categorySlug: 'soup',
    image:
      'https://enjoyrolls.ru/image/cache/catalog/newphoto/sup/tomyamkrevetka-800x599.png',
    description:
      'Острый, кислый, сливочный. Легендарный тайский суп, который согревает душу и тело.',
    cookingTime: 30,
    calories: 320,
    difficulty: Difficulty.MEDIUM,
    ingredients: [
      { name: 'Креветки', amount: '300 г' },
      { name: 'Кокосовое молоко', amount: '400 мл' },
      { name: 'Паста Том Ям', amount: '2 ст.л.' },
      { name: 'Грибы', amount: '150 г' },
      { name: 'Лайм', amount: '1 шт' },
    ],
    steps: [
      'Обжарьте пасту, добавьте бульон и кокосовое молоко.',
      'Добавьте грибы и варите 5 минут.',
      'Бросьте креветки и варите еще 2 минуты.',
      'Выжмите сок лайма перед подачей.',
    ],
  },
  {
    title: 'Тыквенный крем-суп',
    slug: 'pumpkin-soup',
    categorySlug: 'soup',
    image:
      'https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?auto=format&fit=crop&q=80&w=1200',
    description:
      'Осенний уют в тарелке. Бархатистая текстура, сладость тыквы и аромат мускатного ореха.',
    cookingTime: 40,
    calories: 200,
    difficulty: Difficulty.EASY,
    ingredients: [
      { name: 'Тыква', amount: '500 г' },
      { name: 'Сливки 20%', amount: '200 мл' },
      { name: 'Лук', amount: '1 шт' },
      { name: 'Чеснок', amount: '2 зубчика' },
      { name: 'Тыквенные семечки', amount: 'для подачи' },
    ],
    steps: [
      'Запеките или отварите тыкву до мягкости.',
      'Обжарьте лук и чеснок.',
      'Взбейте все блендером, вливая сливки.',
      'Прогрейте, но не кипятите. Посыпьте семечками.',
    ],
  },
];

const REVIEWS_TEMPLATES = [
  { text: 'Это просто божественно! Муж просил добавки три раза.', rating: 5 },
  { text: 'Неплохо, но я бы добавил чуть больше соли.', rating: 4 },
  {
    text: 'Выглядит как на картинке, готовится элементарно. Спасибо!',
    rating: 5,
  },
  {
    text: 'Мой первый опыт готовки этого блюда. Инструкция понятная.',
    rating: 5,
  },
  {
    text: 'Слишком калорийно, но раз в месяц можно себя побаловать.',
    rating: 4,
  },
];

async function main() {
  console.log('🌱 Запуск ПРЕМИУМ сидинга...');

  try {
    await prisma.review.deleteMany();
    await prisma.ingredient.deleteMany();
    await prisma.step.deleteMany();
    await prisma.favorite.deleteMany();
    await prisma.recipe.deleteMany();
    await prisma.category.deleteMany();
    await prisma.user.deleteMany();
    console.log('🧹 База очищена');
  } catch (e) {
    console.log('⚠️ База была пуста или ошибка очистки');
  }

  const hashedPassword = await bcrypt.hash('password123', 10);
  const users: User[] = [];
  for (const u of USERS_DATA) {
    users.push(
      await prisma.user.create({ data: { ...u, password: hashedPassword } }),
    );
  }
  console.log('👨‍🍳 Шефы созданы');

  for (const c of CATEGORIES_DATA) {
    await prisma.category.create({ data: c });
  }
  console.log('📂 Категории созданы');

  const searchDocuments: any[] = [];
  let counter = 0;

  for (const r of RECIPES_DATA) {
    const author = users[counter % users.length];
    const recipe = await prisma.recipe.create({
      data: {
        title: r.title,
        slug: r.slug,
        description: r.description,
        image: r.image,
        difficulty: r.difficulty,
        cookingTime: r.cookingTime,
        calories: r.calories,
        authorId: author.id,
        categories: { connect: { slug: r.categorySlug } },
        ingredients: { create: r.ingredients },
        steps: {
          create: r.steps.map((s, i) => ({ order: i + 1, description: s })),
        },
        reviews: {
          create: [
            {
              ...REVIEWS_TEMPLATES[counter % 5],
              userId: users[(counter + 1) % users.length].id,
            },
            {
              ...REVIEWS_TEMPLATES[(counter + 2) % 5],
              userId: users[(counter + 2) % users.length].id,
            },
          ],
        },
      },
      include: { ingredients: true, reviews: true },
    });

    searchDocuments.push({
      id: recipe.id,
      title: recipe.title,
      description: recipe.description,
      categorySlug: r.categorySlug,
      difficulty: recipe.difficulty,
      createdAt: recipe.createdAt.getTime(),
      reviewsCount: 2,
      ingredients: recipe.ingredients.map((i) => i.name).join(' '),
    });

    counter++;
  }

  try {
    const index = meili.index('recipes');
    await index.deleteAllDocuments();
    await index.updateFilterableAttributes(['categorySlug', 'difficulty']);
    await index.updateSortableAttributes(['createdAt', 'reviewsCount']);
    await index.updateSearchableAttributes([
      'title',
      'description',
      'ingredients',
    ]);
    await index.addDocuments(searchDocuments);
    console.log('✅ Поиск обновлен');
  } catch (error) {
    console.error(
      '⚠️ MeiliSearch недоступен (не критично для сида, если он еще не запущен)',
    );
  }

  console.log(`🚀 Готово! Создано ${RECIPES_DATA.length} идеальных рецептов.`);
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
