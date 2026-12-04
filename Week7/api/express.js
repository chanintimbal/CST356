
const express = require('express');

const app = express();
const PORT = 3000;

app.use(express.json());
const path = require('path');

app.use(express.static(path.join(__dirname, '../web')));

const music = [
    {
        id: 1,
        title: "Operator",
        artist: "Jim Croce",
        genre: "Soft Rock",
        year: 1972,
        duration: "3:49"
    },
    {
        id: 2,
        title: "Hotel California",
        artist: "Eagles",
        genre: "Rock",
        year: 1976,
        duration: "6:30"
    }
];

//all songs
app.get('/music', (req, res) => {
    const result = music.map(song => ({
        id: song.id,
        title: song.title,
        artist: song.artist,
        genre: song.genre,
        year: song.year,
        duration: song.duration
    }));

    res.status(200).json(result);
});

//one id
app.get('/music/:id', (req, res) => {
    const id = Number(req.params.id);

    const song = music.find(song => song.id === id);

    if (!song) {
        return res.status(404).json({
            message: "Song not found"
        });
    }

    res.status(200).json(song);
});

//add new song
app.post('/music', (req, res) => {
    const { title, artist, genre, year, duration } = req.body;

    if (!title || !artist || !genre || !year || !duration) {
        return res.status(400).json({
            message: "Please provide all song information"
        });
    }

    const newSong = {
        id: music.length
            ? Math.max(...music.map(song => song.id)) + 1
            : 1,
        title,
        artist,
        genre,
        year,
        duration
    };

    music.push(newSong);

    res.status(201).json(newSong);
});

//update song
app.put('/music/:id', (req, res) => {
    const id = Number(req.params.id);

    const song = music.find(song => song.id === id);

    if (!song) {
        return res.status(404).json({
            message: "Song not found"
        });
    }

    const { title, artist, genre, year, duration } = req.body;

    if (!title || !artist || !genre || !year || !duration) {
        return res.status(400).json({
            message: "some information is missing"
        });
    }

    song.title = title;
    song.artist = artist;
    song.genre = genre;
    song.year = year;
    song.duration = duration;

    res.status(200).json(song);
});


 //delete a song
app.delete('/music/:id', (req, res) => {
    const id = Number(req.params.id);

    const index = music.findIndex(song => song.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "Song not found"
        });
    }

    const deletedSong = music.splice(index, 1)[0];

    res.status(200).json(deletedSong);
});


 //418
app.get('/teapot', (req, res) => {
    res.status(418).json({
        message: "I'm a teapot! I cannot brew coffee."
    });
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../web/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
