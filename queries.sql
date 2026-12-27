CREATE TABLE books (
    id SERIAL PRIMARY KEY,
    isbn VARCHAR(20) UNIQUE NOT NULL,
    title VARCHAR(256) NOT NULL,
    author VARCHAR(256) NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 10),
    date_read DATE,
    review TEXT
);