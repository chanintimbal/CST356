import { useEffect, useState } from 'react';
import './App.css';

const API_URL = '/music';

function App() {
    const [songs, setSongs] = useState([]);
    const [message, setMessage] = useState('');

    const [song, setSong] = useState({
        id: null,
        title: '',
        artist: '',
        genre: '',
        year: '',
        duration: ''
    });

    async function loadMusic() {
        try {
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error('Failed to load songs');
            }

            const result = await response.json();
            setSongs(result);

        } catch (error) {
            setMessage(error.message);
            console.error(error);
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const method = song.id ? 'PUT' : 'POST';
        const url = song.id ? `${API_URL}/${song.id}` : API_URL;

        try {
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(song)
            });

            if (!response.ok) {
                const result = await response.json();
                throw new Error(result.message || 'Failed to save song');
            }

            setMessage('Song saved successfully!');
            clearForm();
            await loadMusic();

        } catch (error) {
            setMessage(error.message);
            console.error(error);
        }
    }

    async function selectSong(id) {
        try {
            const response = await fetch(`${API_URL}/${id}`);

            if (!response.ok) {
                const result = await response.json();
                throw new Error(result.message || 'Failed to select song');
            }

            const result = await response.json();

            setSong(result);
            setMessage('Song selected!');

        } catch (error) {
            setMessage(error.message);
        }
    }

    async function handleDelete(id) {
        if (!window.confirm('Are you sure you want to delete this song?')) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('Failed to delete song');
            }

            setMessage('Song deleted successfully!');
            clearForm();
            await loadMusic();

        } catch (error) {
            setMessage(error.message);
        }
    }

    function clearForm() {
        setSong({
            id: null,
            title: '',
            artist: '',
            genre: '',
            year: '',
            duration: ''
        });
    }

    function handleChange(event) {
        const { name, value } = event.target;

        setSong(previousSong => ({
            ...previousSong,
            [name]: value
        }));
    }

    useEffect(() => {
        loadMusic();
    }, []);

    return (
        <>
            <h1>Music Collection</h1>

            <div className="form-container">
                <form onSubmit={handleSubmit}>
                    <input
                        name="title"
                        value={song.title}
                        onChange={handleChange}
                        placeholder="Song Title"
                        required
                    />

                    <input
                        name="artist"
                        value={song.artist}
                        onChange={handleChange}
                        placeholder="Artist"
                        required
                    />

                    <input
                        name="genre"
                        value={song.genre}
                        onChange={handleChange}
                        placeholder="Genre"
                    />

                    <input
                        name="year"
                        value={song.year}
                        onChange={handleChange}
                        placeholder="Year"
                    />

                    <input
                        name="duration"
                        value={song.duration}
                        onChange={handleChange}
                        placeholder="Duration"
                    />

                    <button type="submit">
                        {song.id ? 'Update Song' : 'Add Song'}
                    </button>

                    <button type="button" onClick={clearForm}>
                        Clear
                    </button>
                </form>
            </div>

            <p className="song-saved">{message}</p>

            <div className="song-list">
                <h2>My Songs</h2>

                {songs.length === 0 ? (
                    <p>No songs found.</p>
                ) : (
                    songs.map(item => (
                        <div key={item.id} className="song-block">
                            <div onClick={() => selectSong(item.id)}>
                                <strong>{item.title}</strong>
                                <p>Artist: {item.artist}</p>
                                <p>Genre: {item.genre}</p>
                                <p>Year: {item.year}</p>
                                <p>Duration: {item.duration}</p>
                            </div>

                            <button
                                className="delete-btn"
                                onClick={() => handleDelete(item.id)}
                            >
                                Delete
                            </button>
                        </div>
                    ))
                )}
            </div>
        </>
    );
}

export default App;
