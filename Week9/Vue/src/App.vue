
<script setup>
import { reactive, ref, onMounted } from 'vue';

const API_URL = '/music';

const title = ref('Music Collection');
const songs = ref([]);
const message = ref('');

const song = reactive({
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
        if (!response.ok) throw new Error('Failed to load songs');

        songs.value = await response.json();
    } catch (error) {
        message.value = error.message;
        console.error(error);
    }
}

async function handleSubmit() {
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

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Failed to save song');
        }

        message.value = 'Song saved successfully!';
        clearForm();
        await loadMusic();

    } catch (error) {
        message.value = error.message;
        console.error(error);
    }
}

async function selectSong(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const result = await response.json();

        if (!response.ok) throw new Error(result.message);

        Object.assign(song, result);
        message.value = 'Song selected!';

    } catch (error) {
        message.value = error.message;
    }
}

async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this song?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete song');

        message.value = 'Song deleted successfully!';
        clearForm();
        await loadMusic();

    } catch (error) {
        message.value = error.message;
    }
}

function clearForm() {
    Object.assign(song, {
        id: null,
        title: '',
        artist: '',
        genre: '',
        year: '',
        duration: ''
    });
}

onMounted(loadMusic);
</script>

<template>
    <h1>{{ title }}</h1>

    <div class="form-container">
        <form @submit.prevent="handleSubmit">
            <input v-model="song.title" placeholder="Song Title" required />
            <input v-model="song.artist" placeholder="Artist" required />
            <input v-model="song.genre" placeholder="Genre" />
            <input v-model="song.year" placeholder="Year" />
            <input v-model="song.duration" placeholder="Duration" />

            <button type="submit">
                {{ song.id ? 'Update Song' : 'Add Song' }}
            </button>

            <button type="button" @click="clearForm">Clear</button>
        </form>
    </div>

    <p class="song-saved">{{ message }}</p>

    <div class="song-list">
        <h2>My Songs</h2>

        <p v-if="songs.length === 0">No songs found.</p>

        <div v-for="item in songs" :key="item.id" class="song-block">
            <div @click="selectSong(item.id)">
                <strong>{{ item.title }}</strong>
                <p>Artist: {{ item.artist }}</p>
                <p>Genre: {{ item.genre }}</p>
                <p>Year: {{ item.year }}</p>
                <p>Duration: {{ item.duration }}</p>
            </div>

            <button class="delete-btn" @click="handleDelete(item.id)">Delete</button>
        </div>
    </div>
</template>
