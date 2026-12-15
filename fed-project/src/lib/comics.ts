export type Comic = {
  BookId: number;
  BackendId?: string;
  Category: string;
  Price: number;
  Title: string;
  Authors: string;
  Publisher: string;
  PublicationYear: number;
  Condition: string;
};

export const initialComics: Comic[] = [
  {
    BookId: 1,
    Category: "Adventure",
    Price: 12.5,
    Title: "Moonlit City",
    Authors: "A. Rivera",
    Publisher: "Northstar Press",
    PublicationYear: 2022,
    Condition: "Very good",
  },
  {
    BookId: 2,
    Category: "Science fiction",
    Price: 9.99,
    Title: "The Last Astronaut",
    Authors: "J. Chen",
    Publisher: "Orbit House",
    PublicationYear: 2020,
    Condition: "Good",
  },
  {
    BookId: 3,
    Category: "Adventure",
    Price: 15,
    Title: "Forest of Echoes",
    Authors: "M. Okafor",
    Publisher: "Northstar Press",
    PublicationYear: 2024,
    Condition: "Like new",
  },
];
