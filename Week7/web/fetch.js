//Observable
function Observable(initialValue) {
    let value = initialValue;
    const observers = [];

    this.getValue = function () {
        return value;
    };

    this.setValue = function (newValue) {
        value = newValue;

        observers.forEach(observer => {
            observer(value);
        });
    };

    this.subscribe = function (observer) {
        observers.push(observer);
    };
}

//song info
const musicData = new Observable({
    id: null,
    title: '',
    artist: '',
    genre: '',
    year: '',
    duration: ''
});

//api
const API_URL = '/music';

//html elements
const musicList = document.getElementById('musicList');
const musicForm = document.getElementById('musicForm');
const refreshBtn = document.getElementById('refreshBtn');
const newBtn = document.getElementById('newBtn');
const message = document.getElementById('message');

//form changes
musicForm.addEventListener('input', () => {
    musicData.setValue({
        id: musicData.getValue().id,
        title: document.getElementById('title').value,
        artist: document.getElementById('artist').value,
        genre: document.getElementById('genre').value,
        year: document.getElementById('year').value,
        duration: document.getElementById('duration').value
    });
});

//load the music
async function loadMusic() {
    try {
        const response = await fetch(API_URL);
        const songs = await response.json();
        
        if (!response.ok) {
            throw new Error('Failed to load songs');
        }

        musicList.innerHTML = '';

        songs.forEach(song => {
            const row = document.createElement('div');

            row.className = 'd-flex justify-content-between align-items-center border-bottom py-3';

            const details = document.createElement('div');
            details.innerHTML = `
                <strong>${song.title}</strong>
                <p class="text-muted mb-0">Artist: ${song.artist}</p>
                <p class="text-muted mb-0">Genre: ${song.genre}</p>
                <p class="text-muted mb-0">Year: ${song.year}</p>
                <p class="text-muted mb-0">Duration: ${song.duration}</p>
            `;

            details.style.cursor = 'pointer';

            details.addEventListener('click', () => {
                getSong(song.id);
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn btn-danger btn-sm';
            deleteBtn.textContent = 'Delete';

            deleteBtn.addEventListener('click', () => {
                deleteSong(song.id);
            });

            row.append(details, deleteBtn);
            musicList.appendChild(row);
        });

        if (songs.length === 0) {
            musicList.textContent = 'No songs found.';
        }

    } catch (error) {
        musicList.textContent = 'Error loading music.';
        console.error(error);
    }
}

//save a new song or update
musicForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const song = musicData.getValue();
    const id = musicData.getValue().id;

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(song)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Failed to save song');
        }

        message.textContent = 'Song saved successfully!';
        message.className = 'text-success mt-3';

        musicForm.reset();

        musicData.setValue({
            id: null,
            title: '',
            artist: '',
            genre: '',
            year: '',
            duration: ''
        });

        loadMusic();

    } catch (error) {
        message.textContent = error.message;
        message.className = 'text-danger mt-3';
        console.error(error);
    }
});


async function getSong(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);

        const song = await response.json();

        if (!response.ok) {
            throw new Error(song.message);
        }

        document.getElementById('songId').value = song.id;
        document.getElementById('title').value = song.title;
        document.getElementById('artist').value = song.artist;
        document.getElementById('genre').value = song.genre;
        document.getElementById('year').value = song.year;
        document.getElementById('duration').value = song.duration;

        musicData.setValue(song);

        message.textContent = 'Song selected!';
        message.className = 'text-primary mt-3';

    } catch (error) {
        message.textContent = error.message;
        console.error(error);
    }
}


async function deleteSong(id) {
    if (!confirm('Are you sure you want to delete this song?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        message.textContent = 'Song deleted successfully!';
        message.className = 'text-success mt-3';

        musicForm.reset();

        musicData.setValue({
            id: null,
            title: '',
            artist: '',
            genre: '',
            year: '',
            duration: ''
        });

        loadMusic();

    } catch (error) {
        message.textContent = error.message;
        console.error(error);
    }
}


musicForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const song = musicData.getValue();
    const id = document.getElementById('songId').value;

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(song)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        message.textContent = 'Song saved successfully!';
        message.className = 'text-success mt-3';

        musicForm.reset();

        musicData.setValue({
            id: null,
            title: '',
            artist: '',
            genre: '',
            year: '',
            duration: ''
        });

        loadMusic();

    } catch (error) {
        message.textContent = error.message;
        message.className = 'text-danger mt-3';
        console.error(error);
    }
});


//clear
newBtn.addEventListener('click', () => {
    musicForm.reset();

    musicData.setValue({
        id: null,
        title: '',
        artist: '',
        genre: '',
        year: '',
        duration: ''
    });

    message.textContent = '';
});

//refresh
refreshBtn.addEventListener('click', loadMusic);

//load
loadMusic();