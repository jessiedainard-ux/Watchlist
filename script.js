document.addEventListener('DOMContentLoaded', () => {
    displayMovies();
    setupSortable(); // Ativa a função de arrastar
});

// --- NOVIDADE: Configuração do Arrastar e Soltar ---
function setupSortable() {
    const list = document.getElementById('movieList');
    
    Sortable.create(list, {
        animation: 150, // Suaviza o movimento
        ghostClass: 'sortable-ghost', // Classe para o rastro do item
        onEnd: function () {
            saveNewOrder(); // Salva a ordem assim que você solta o card
        }
    });
}

function saveNewOrder() {
    const listItems = document.querySelectorAll('#movieList li');
    const oldMovies = JSON.parse(localStorage.getItem('myMoviesList')) || [];
    let newOrder = [];

    // Lê a nova ordem baseada nos IDs que estão na tela
    listItems.forEach(li => {
        const id = parseInt(li.getAttribute('data-id'));
        const movie = oldMovies.find(m => m.id === id);
        if (movie) newOrder.push(movie);
    });

    localStorage.setItem('myMoviesList', JSON.stringify(newOrder));
}
// --------------------------------------------------

function addMovie() {
    const titleInput = document.getElementById('movieInput');
    const imgInput = document.getElementById('movieImg');
    const ratingInput = document.getElementById('movieRating');
    
    const movieName = titleInput.value.trim();
    const movieImg = imgInput.value.trim();
    const movieRating = ratingInput.value;

    if (movieName === "") return alert("Digite o nome do filme!");

    const movie = {
        id: Date.now(),
        name: movieName,
        img: movieImg || 'https://via.placeholder.com/70x100?text=Sem+Foto',
        rating: movieRating
    };

    saveMovie(movie);
    renderMovie(movie);
    
    titleInput.value = "";
    imgInput.value = "";
    ratingInput.value = "";
}

function renderMovie(movie) {
    const list = document.getElementById('movieList');
    const li = document.createElement('li');
    li.setAttribute('data-id', movie.id);
    li.style.cursor = 'grab'; // Indica que o item pode ser segurado
    
    updateLiContent(li, movie);
    list.appendChild(li);
}

function updateLiContent(li, movie) {
    let stars = movie.rating ? '⭐'.repeat(movie.rating) : 'Ainda não vimos';

    li.innerHTML = `
        <img src="${movie.img}" class="movie-poster" draggable="false">
        <div class="movie-info" id="info-${movie.id}">
            <span class="movie-title">${movie.name}</span>
            <span class="movie-rating">${stars}</span>
        </div>
        <div class="actions">
            <button class="btn-edit" onclick="toggleEdit(${movie.id})">Nota/Editar</button>
            <button class="btn-remove" onclick="removeMovie(${movie.id})">Apagar</button>
        </div>
    `;
}

function toggleEdit(id) {
    const infoDiv = document.getElementById(`info-${id}`);
    const movies = JSON.parse(localStorage.getItem('myMoviesList'));
    const movie = movies.find(m => m.id === id);

    if (infoDiv.classList.contains('edit-mode')) return;

    infoDiv.classList.add('edit-mode');
    infoDiv.innerHTML = `
        <span class="movie-title">${movie.name}</span>
        <select id="newRating-${id}">
            <option value="5" ${movie.rating == 5 ? 'selected' : ''}>⭐⭐⭐⭐⭐ (5)</option>
            <option value="4" ${movie.rating == 4 ? 'selected' : ''}>⭐⭐⭐⭐ (4)</option>
            <option value="3" ${movie.rating == 3 ? 'selected' : ''}>⭐⭐⭐ (3)</option>
            <option value="2" ${movie.rating == 2 ? 'selected' : ''}>⭐⭐ (2)</option>
            <option value="1" ${movie.rating == 1 ? 'selected' : ''}>⭐ (1)</option>
        </select>
        <button class="btn-save" onclick="saveNewRating(${id})">Salvar Nota</button>
    `;
}

function saveNewRating(id) {
    const newRating = document.getElementById(`newRating-${id}`).value;
    let movies = JSON.parse(localStorage.getItem('myMoviesList'));
    
    const movieIndex = movies.findIndex(m => m.id === id);
    movies[movieIndex].rating = newRating;
    
    localStorage.setItem('myMoviesList', JSON.stringify(movies));
    
    const li = document.querySelector(`[data-id="${id}"]`);
    updateLiContent(li, movies[movieIndex]);
}

function saveMovie(movie) {
    let movies = JSON.parse(localStorage.getItem('myMoviesList')) || [];
    movies.push(movie);
    localStorage.setItem('myMoviesList', JSON.stringify(movies));
}

function displayMovies() {
    let movies = JSON.parse(localStorage.getItem('myMoviesList')) || [];
    movies.forEach(renderMovie);
}

function removeMovie(id) {
    let movies = JSON.parse(localStorage.getItem('myMoviesList')) || [];
    movies = movies.filter(movie => movie.id !== id);
    localStorage.setItem('myMoviesList', JSON.stringify(movies));
    document.querySelector(`[data-id="${id}"]`).remove();
}