import express from 'express';
import pg from 'pg';
import axios from 'axios';
import 'dotenv/config';

const app = express();
const port = 3000;

const sortOptions = {
    title: 'title',
    rating: 'rating',
    recent: 'date_read',
};

const db = new pg.Client({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});
db.connect();

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

app.get('/', async (req, res) => {
    try {
        const orderBy = sortOptions[req.query.sort] || 'id';
        const result = await db.query(`SELECT * FROM books ORDER BY ${orderBy}`);
        res.render('index.ejs', { books: result.rows });
    } catch (error) {
        console.log(error);
        res.status(500).send('Could not load');
    }
});

app.post('/add', async (req, res) => {
    const { isbn, title, author, rating, date_read,review } = req.body;
    try {
        await db.query(
            'INSERT INTO books (isbn, title, author, rating, date_read, review) VALUES ($1, $2, $3, $4, $5, $6)',
            [isbn, title, author, rating || null, date_read || null, review ]
        );
        res.redirect('/');
    } catch (error) {
        console.log(error);
        res.status(500).send('Could not add book');
    }
});


app.get('/cover/:isbn', async (req,res) => {
    const isbn = req.params.isbn;
    try {
        const response = await axios.get(
            `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`,
            {responseType: 'arraybuffer'}
        );
        res.set('content-type', 'image/jpeg');
        res.send(response.data);
    } catch (error) {
        console.log('No cover for', isbn);
        res.status(404).send('No cover');
    }
})

app.post('/delete/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM books WHERE id = $1', [req.params.id]);
        res.redirect('/');
    } catch (error) {
        console.log(error);
        res.status(500).send('Couldnt delete book');
    }
})

app.post('/edit/:id', async (req,res) => {
    const {rating, review } = req.body;
    try {
        await db.query(
            'UPDATE books SET rating = $1, review = $2 WHERE id = $3',
            [rating || null, review || null, req.params.id]
        );
        res.redirect('/');
    } catch (error) {
        console.log(error);
        res.status(500).send('Could not edit book');
    }
})

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});