const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const multer = require('multer');
const db = require('./db');
const fs = require('fs');

const app = express();
const port = 3000;

// ======================
// CONFIG
// ======================
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static('public'));

// FIX AGAR FOLDER UPLOAD BISA DIAKSES
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(bodyParser.urlencoded({ extended: false }));

// ======================
// MULTER
// ======================
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },

    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

// ======================
// READ
// ======================
app.get('/', (req, res) => {

    db.query('SELECT * FROM users', (err, results) => {

        if (err) {
            console.error(err);
            return res.send('Error database');
        }

        res.render('index', {
            users: results
        });

    });

});

// ======================
// CREATE FORM
// ======================
app.get('/add', (req, res) => {
    res.render('add');
});

// ======================
// CREATE
// ======================
app.post('/add', upload.single('file'), (req, res) => {

    const { name, email } = req.body;

    if (!req.file) {
        return res.send('File wajib diupload');
    }

    const filename = req.file.filename;

    db.query(
        'INSERT INTO users (name, email, filename) VALUES (?, ?, ?)',
        [name, email, filename],
        (err) => {

            if (err) {
                console.error(err);
                return res.send('Error insert');
            }

            res.redirect('/');

        }
    );

});

// ======================
// EDIT FORM
// ======================
app.get('/edit/:id', (req, res) => {

    const id = req.params.id;

    db.query(
        'SELECT * FROM users WHERE id = ?',
        [id],
        (err, results) => {

            if (err) {
                console.error(err);
                return res.send('Error');
            }

            res.render('edit', {
                user: results[0]
            });

        }
    );

});

// ======================
// UPDATE
// ======================
app.post('/edit/:id', upload.single('file'), (req, res) => {

    const id = req.params.id;
    const { name, email } = req.body;

    db.query(
        'SELECT * FROM users WHERE id = ?',
        [id],
        (err, results) => {

            if (err) {
                console.error(err);
                return res.send('Error');
            }

            const oldFile = results[0].filename;

            let filename = oldFile;

            // kalau upload file baru
            if (req.file) {

                filename = req.file.filename;

                // hapus file lama
                if (oldFile) {

                    const oldPath = path.join(__dirname, 'uploads', oldFile);

                    fs.unlink(oldPath, (err) => {
                        if (err) {
                            console.log('Gagal hapus file lama');
                        }
                    });

                }

            }

            db.query(
                'UPDATE users SET name = ?, email = ?, filename = ? WHERE id = ?',
                [name, email, filename, id],
                (err) => {

                    if (err) {
                        console.error(err);
                        return res.send('Error update');
                    }

                    res.redirect('/');

                }
            );

        }
    );

});

// ======================
// DELETE
// ======================
app.get('/delete/:id', (req, res) => {

    const id = req.params.id;

    db.query(
        'SELECT filename FROM users WHERE id = ?',
        [id],
        (err, results) => {

            if (err) {
                console.error(err);
                return res.send('Error');
            }

            const filename = results[0]?.filename;

            // hapus file gambar
            if (filename) {

                const imagePath = path.join(__dirname, 'uploads', filename);

                fs.unlink(imagePath, (err) => {
                    if (err) {
                        console.log('Gagal hapus file');
                    }
                });

            }

            // hapus data db
            db.query(
                'DELETE FROM users WHERE id = ?',
                [id],
                (err) => {

                    if (err) {
                        console.error(err);
                        return res.send('Error delete');
                    }

                    res.redirect('/');

                }
            );

        }
    );

});

// ======================
// SERVER
// ======================
app.listen(port, () => {
    console.log(`App running at http://localhost:${port}`);
});