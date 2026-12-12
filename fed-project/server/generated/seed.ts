import bcrypt from "bcrypt";
import { db } from "./db";

const users = [
  {
    userId: "USR001",
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    phoneNumber: "+358 50 000 0001",
    password: "JohnTest!2026",
    role: "Customer",
    membershipStatus: "Active",
  },
  {
    userId: "USR002",
    firstName: "Emma",
    lastName: "Wilson",
    email: "emma.wilson@example.com",
    phoneNumber: "+358 50 000 0002",
    password: "EmmaTest!2026",
    role: "Customer",
    membershipStatus: "Active",
  },
  {
    userId: "USR003",
    firstName: "Michael",
    lastName: "Smith",
    email: "michael.smith@example.com",
    phoneNumber: "+358 50 000 0003",
    password: "MichaelTest!2026",
    role: "Customer",
    membershipStatus: "Inactive",
  },
  {
    userId: "USR004",
    firstName: "Sophia",
    lastName: "Brown",
    email: "sophia.brown@example.com",
    phoneNumber: "+358 50 000 0004",
    password: "SophiaTest!2026",
    role: "Customer",
    membershipStatus: "Active",
  },
  {
    userId: "USR005",
    firstName: "Oliver",
    lastName: "Jones",
    email: "oliver.jones@example.com",
    phoneNumber: "+358 50 000 0005",
    password: "OliverTest!2026",
    role: "Customer",
    membershipStatus: "Inactive",
  },
  {
    userId: "USR006",
    firstName: "Alex",
    lastName: "Johnson",
    email: "alex.johnson@example.com",
    phoneNumber: "+358 50 000 0006",
    password: "AdminTest!2026",
    role: "Employee",
    membershipStatus: "N/A",
  },
  {
    userId: "USR007",
    firstName: "Emily",
    lastName: "Davis",
    email: "emily.davis@example.com",
    phoneNumber: "+358 50 000 0007",
    password: "StaffTest!2026",
    role: "Employee",
    membershipStatus: "N/A",
  },
];

const authors = [
  {
    authorId: "AUT001",
    firstName: "Stan",
    lastName: "Lee",
    dateOfBirth: "1922-12-28",
    nationality: "American",
    biography:
      "Co-created iconic Marvel characters including Spider-Man, Iron Man and the X-Men.",
  },
  {
    authorId: "AUT002",
    firstName: "Jack",
    lastName: "Kirby",
    dateOfBirth: "1917-08-28",
    nationality: "American",
    biography:
      "Influential comic book artist and writer who co-created many iconic Marvel characters.",
  },
  {
    authorId: "AUT003",
    firstName: "Alan",
    lastName: "Moore",
    dateOfBirth: "1953-11-18",
    nationality: "British",
    biography:
      "Writer known for Watchmen, V for Vendetta and The League of Extraordinary Gentlemen.",
  },
  {
    authorId: "AUT004",
    firstName: "Frank",
    lastName: "Miller",
    dateOfBirth: "1957-01-27",
    nationality: "American",
    biography:
      "Comic book writer and artist known for The Dark Knight Returns, Sin City and 300.",
  },
  {
    authorId: "AUT005",
    firstName: "Neil",
    lastName: "Gaiman",
    dateOfBirth: "1960-11-10",
    nationality: "British",
    biography: "Writer known for the acclaimed comic book series The Sandman.",
  },
  {
    authorId: "AUT006",
    firstName: "Grant",
    lastName: "Morrison",
    dateOfBirth: "1960-01-31",
    nationality: "Scottish",
    biography:
      "Comic book writer known for Animal Man, Doom Patrol and All-Star Superman.",
  },
  {
    authorId: "AUT007",
    firstName: "Brian",
    lastName: "Vaughan",
    dateOfBirth: "1976-07-17",
    nationality: "American",
    biography:
      "Comic book writer known for Saga, Y: The Last Man and Paper Girls.",
  },
];

const orders = [
  { orderId: "ORD001", date: "2026-11-20", price: 49.9, status: "Completed", userId: "USR001" },
  { orderId: "ORD002", date: "2026-11-21", price: 29.95, status: "New", userId: "USR002" },
  { orderId: "ORD003", date: "2026-11-22", price: 74.5, status: "Processing", userId: "USR003" },
  { orderId: "ORD004", date: "2026-11-23", price: 19.99, status: "Completed", userId: "USR004" },
  { orderId: "ORD005", date: "2026-11-24", price: 59.9, status: "New", userId: "USR005" },
];

const books = [
  { bookId: "BOK001", category: "Superhero", price: 19.99, title: "The Amazing Spider-Man", publicationYear: 2020, quantity: 2 },
  { bookId: "BOK002", category: "Superhero", price: 24.99, title: "Fantastic Four", publicationYear: 2019, quantity: 2 },
  { bookId: "BOK003", category: "Superhero", price: 29.99, title: "X-Men: The Dark Phoenix Saga", publicationYear: 2018, quantity: 2 },
  { bookId: "BOK004", category: "Superhero", price: 29.91, title: "The Mighty Thor", publicationYear: 2021, quantity: 2 },
  { bookId: "BOK005", category: "Superhero", price: 34.99, title: "The New Gods", publicationYear: 2017, quantity: 2 },
  { bookId: "BOK006", category: "Superhero", price: 9.96, title: "Kamandi: The Last Boy on Earth", publicationYear: 2016, quantity: 2 },
  { bookId: "BOK007", category: "Superhero", price: 31.99, title: "The Fourth World", publicationYear: 2015, quantity: 2 },
  { bookId: "BOK008", category: "Graphic Novel", price: 39.51, title: "Watchmen", publicationYear: 1987, quantity: 2 },
  { bookId: "BOK009", category: "Dystopian", price: 25.99, title: "V for Vendetta", publicationYear: 1989, quantity: 2 },
  { bookId: "BOK010", category: "Fantasy", price: 29.99, title: "The League of Extraordinary Gentlemen", publicationYear: 1999, quantity: 2 },
  { bookId: "BOK011", category: "Superhero", price: 21.99, title: "The Dark Knight Returns", publicationYear: 1986, quantity: 2 },
  { bookId: "BOK012", category: "Crime", price: 32.99, title: "Sin City: The Hard Goodbye", publicationYear: 1991, quantity: 2 },
  { bookId: "BOK013", category: "Historical Fiction", price: 26.5, title: "300", publicationYear: 1998, quantity: 2 },
  { bookId: "BOK014", category: "Fantasy", price: 34.91, title: "The Sandman: Preludes & Nocturnes", publicationYear: 1989, quantity: 2 },
  { bookId: "BOK015", category: "Fantasy", price: 39.99, title: "The Sandman: The Doll's House", publicationYear: 1989, quantity: 2 },
  { bookId: "BOK016", category: "Superhero", price: 24.99, title: "All-Star Superman", publicationYear: 2005, quantity: 2 },
  { bookId: "BOK017", category: "Superhero", price: 27.99, title: "JLA: Earth 2", publicationYear: 2000, quantity: 2 },
  { bookId: "BOK018", category: "Science Fiction", price: 29.99, title: "Animal Man: The Hunt", publicationYear: 1988, quantity: 2 },
  { bookId: "BOK019", category: "Science Fiction", price: 36.99, title: "Saga, Volume 1", publicationYear: 2012, quantity: 2 },
  { bookId: "BOK020", category: "Science Fiction", price: 31.99, title: "Y: The Last Man, Volume 1", publicationYear: 2002, quantity: 2 },
];

const comicBooks = [
  ["9781000000001", "Paperback", "Marvel Comics", "2020-03-15", "Very Good", "English", "Ordered", "BOK001"],
  ["9781000000002", "Hardcover", "Marvel Comics", "2020-03-15", "Excellent", "English", "Ordered", "BOK001"],
  ["9781000000003", "Paperback", "Marvel Comics", "2019-06-20", "Good", "English", "Ordered", "BOK002"],
  ["9781000000004", "Hardcover", "Marvel Comics", "2019-06-20", "Very Good", "English", "Available", "BOK002"],
  ["9781000000005", "Paperback", "Marvel Comics", "2018-09-12", "Excellent", "English", "Available", "BOK003"],
  ["9781000000006", "Hardcover", "Marvel Comics", "2018-09-12", "Good", "English", "Available", "BOK003"],
  ["9781000000007", "Paperback", "Marvel Comics", "2021-02-10", "Very Good", "English", "Ordered", "BOK004"],
  ["9781000000008", "Hardcover", "Marvel Comics", "2021-02-10", "Excellent", "English", "Available", "BOK004"],
  ["9781000000009", "Paperback", "DC Comics", "2017-05-17", "Good", "English", "Ordered", "BOK005"],
  ["9781000000010", "Hardcover", "DC Comics", "2017-05-17", "Excellent", "English", "Available", "BOK005"],
  ["9781000000011", "Paperback", "DC Comics", "2016-08-24", "Very Good", "English", "Ordered", "BOK006"],
  ["9781000000012", "Hardcover", "DC Comics", "2016-08-24", "Good", "English", "Available", "BOK006"],
  ["9781000000013", "Paperback", "DC Comics", "2015-11-11", "Excellent", "English", "Available", "BOK007"],
  ["9781000000014", "Hardcover", "DC Comics", "2015-11-11", "Very Good", "English", "Available", "BOK007"],
  ["9781000000015", "Paperback", "DC Comics", "1987-09-01", "Very Good", "English", "Ordered", "BOK008"],
  ["9781000000016", "Hardcover", "DC Comics", "1987-09-01", "Excellent", "English", "Available", "BOK008"],
  ["9781000000017", "Paperback", "DC Comics", "1989-03-01", "Good", "English", "Available", "BOK009"],
  ["9781000000018", "Hardcover", "DC Comics", "1989-03-01", "Very Good", "English", "Available", "BOK009"],
  ["9781000000019", "Paperback", "Top Shelf Productions", "1999-01-01", "Excellent", "English", "Available", "BOK010"],
  ["9781000000020", "Hardcover", "Top Shelf Productions", "1999-01-01", "Very Good", "English", "Available", "BOK010"],
  ["9781000000021", "Paperback", "DC Comics", "1986-02-01", "Very Good", "English", "Available", "BOK011"],
  ["9781000000022", "Hardcover", "DC Comics", "1986-02-01", "Excellent", "English", "Available", "BOK011"],
  ["9781000000023", "Paperback", "Dark Horse Comics", "1991-04-01", "Good", "English", "Available", "BOK012"],
  ["9781000000024", "Hardcover", "Dark Horse Comics", "1991-04-01", "Very Good", "English", "Available", "BOK012"],
  ["9781000000025", "Paperback", "Dark Horse Comics", "1998-05-01", "Excellent", "English", "Available", "BOK013"],
  ["9781000000026", "Hardcover", "Dark Horse Comics", "1998-05-01", "Good", "English", "Available", "BOK013"],
  ["9781000000027", "Paperback", "DC Comics", "1989-01-01", "Very Good", "English", "Ordered", "BOK014"],
  ["9781000000028", "Hardcover", "DC Comics", "1989-01-01", "Excellent", "English", "Available", "BOK014"],
  ["9781000000029", "Paperback", "DC Comics", "1989-07-01", "Good", "English", "Available", "BOK015"],
  ["9781000000030", "Hardcover", "DC Comics", "1989-07-01", "Very Good", "English", "Available", "BOK015"],
  ["9781000000031", "Paperback", "DC Comics", "2005-01-01", "Excellent", "English", "Ordered", "BOK016"],
  ["9781000000032", "Hardcover", "DC Comics", "2005-01-01", "Very Good", "English", "Available", "BOK016"],
  ["9781000000033", "Paperback", "DC Comics", "2000-01-01", "Good", "English", "Available", "BOK017"],
  ["9781000000034", "Hardcover", "DC Comics", "2000-01-01", "Excellent", "English", "Available", "BOK017"],
  ["9781000000035", "Paperback", "DC Comics", "1988-01-01", "Very Good", "English", "Available", "BOK018"],
  ["9781000000036", "Hardcover", "DC Comics", "1988-01-01", "Good", "English", "Available", "BOK018"],
  ["9781000000037", "Paperback", "Image Comics", "2012-10-10", "Excellent", "English", "Available", "BOK019"],
  ["9781000000038", "Hardcover", "Image Comics", "2012-10-10", "Very Good", "English", "Available", "BOK019"],
  ["9781000000039", "Paperback", "Vertigo", "2002-09-04", "Good", "English", "Available", "BOK020"],
  ["9781000000040", "Hardcover", "Vertigo", "2002-09-04", "Excellent", "English", "Available", "BOK020"],
  ["9791234567001", "Paperback", "Marvel Comics", "2020-03-15", "Excellent", "English", "Bought", "BOK001"],
  ["9791234567002", "Hardcover", "Marvel Comics", "2019-06-20", "Very Good", "English", "Bought", "BOK002"],
  ["9791234567003", "Paperback", "DC Comics", "1987-09-01", "Good", "English", "Bought", "BOK008"],
  ["9791234567004", "Hardcover", "DC Comics", "1989-01-01", "Excellent", "English", "Bought", "BOK014"],
  ["9791234567005", "Paperback", "DC Comics", "2005-01-01", "Very Good", "English", "Bought", "BOK016"],
  ["9791234567006", "Hardcover", "Image Comics", "2012-10-10", "Excellent", "English", "Bought", "BOK019"],
  ["9791234567007", "Paperback", "Vertigo", "2002-09-04", "Good", "English", "Bought", "BOK020"],
].map(([isbn, format, publisher, publicationDate, condition, language, status, bookId]) => ({
  isbn,
  format,
  publisher,
  publicationDate,
  condition,
  language,
  status,
  bookId,
}));

const comicBookAuthors = [
  ["AUT001", "BOK001"], ["AUT001", "BOK002"], ["AUT001", "BOK003"], ["AUT001", "BOK004"],
  ["AUT002", "BOK005"], ["AUT002", "BOK006"], ["AUT002", "BOK007"],
  ["AUT003", "BOK008"], ["AUT003", "BOK009"], ["AUT003", "BOK010"],
  ["AUT004", "BOK011"], ["AUT004", "BOK012"], ["AUT004", "BOK013"],
  ["AUT005", "BOK014"], ["AUT005", "BOK015"],
  ["AUT006", "BOK016"], ["AUT006", "BOK017"], ["AUT006", "BOK018"],
  ["AUT007", "BOK019"], ["AUT007", "BOK020"],
].map(([authorId, bookId]) => ({ authorId, bookId }));

const orderItems = [
  { orderId: "ORD001", isbn: "9781000000001", unitPrice: 19.99 },
  { orderId: "ORD001", isbn: "9781000000007", unitPrice: 29.91 },
  { orderId: "ORD002", isbn: "9781000000002", unitPrice: 19.99 },
  { orderId: "ORD002", isbn: "9781000000011", unitPrice: 9.96 },
  { orderId: "ORD003", isbn: "9781000000009", unitPrice: 34.99 },
  { orderId: "ORD003", isbn: "9781000000015", unitPrice: 39.51 },
  { orderId: "ORD004", isbn: "9781000000003", unitPrice: 24.99 },
  { orderId: "ORD005", isbn: "9781000000031", unitPrice: 24.99 },
  { orderId: "ORD005", isbn: "9781000000027", unitPrice: 34.91 },
];

const userComicBooks = [
  { userId: "USR001", isbn: "9791234567001" },
  { userId: "USR001", isbn: "9791234567002" },
  { userId: "USR002", isbn: "9791234567003" },
  { userId: "USR002", isbn: "9791234567004" },
  { userId: "USR003", isbn: "9791234567005" },
  { userId: "USR004", isbn: "9791234567006" },
  { userId: "USR005", isbn: "9791234567007" },
];

async function seed() {
  try {
    await db.transaction(async (tx) => {
      for (const user of users) {
        const { password, ...userData } = user;
        await tx.orm.public.User.create({
          ...userData,
          passwordHash: await bcrypt.hash(password, 10),
        });
      }

      for (const author of authors) {
        await tx.orm.public.Author.create(author);
      }

      for (const book of books) {
        await tx.orm.public.BookStock.create(book);
      }

      for (const comicBook of comicBooks) {
        await tx.orm.public.ComicBook.create(comicBook);
      }

      for (const comicBookAuthor of comicBookAuthors) {
        await tx.orm.public.ComicBookAuthor.create(comicBookAuthor);
      }

      for (const order of orders) {
        await tx.orm.public.Order.create(order);
      }

      for (const orderItem of orderItems) {
        await tx.orm.public.OrderItem.create(orderItem);
      }

      for (const userComicBook of userComicBooks) {
        await tx.orm.public.UserComicBook.create(userComicBook);
      }
    });
  } finally {
    await db.close();
  }
}

await seed();