import { api } from '../services/api.js';
import { toast } from '../components/toast.js';
import { router } from '../router.js';
import { AgeRating } from '../models/models.js';

export async function MovieFormPage(params) {
    const isEdit = !!params.id;
    const container = document.createElement('div');
    
    // Load genres for select
    let genres = [];
    try {
        const fetchedGenres = await api.get('/genres/');
        genres = Array.isArray(fetchedGenres) ? fetchedGenres : (fetchedGenres.items || []);
    } catch (e) {}

    let movie = null;
    if (isEdit) {
        try {
            movie = await api.get(`/movies/${params.id}`);
        } catch (e) {
            router.navigate('/movies');
            return container;
        }
    }

    // Keep track of selected genre IDs
    let selectedGenreIds = new Set(
        movie?.genres ? movie.genres.map(g => g.id) : []
    );

    container.innerHTML = `
        <div class="page-actions" style="margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border);">
            <div style="display: flex; align-items: center; gap: 1rem;">
                <button class="btn btn-outline" id="back-btn" style="border-radius: 2rem; padding: 0.5rem 1.25rem;">← Back</button>
                <h2 style="font-size: 1.75rem; font-family: 'Outfit', sans-serif; font-weight: 700;">${isEdit ? 'Edit Movie Details' : 'Create New Movie'}</h2>
            </div>
        </div>
        
        <div class="material-card" style="max-width: 920px; margin: 0 auto; background: var(--surface);">
            <form id="movie-form">
                <div class="form-row">
                    <div class="form-group">
                        <label>Title *</label>
                        <input type="text" name="title" required value="${movie?.title || ''}" placeholder="e.g. Inception">
                    </div>
                    <div class="form-group">
                        <label>Original Title</label>
                        <input type="text" name="original_title" value="${movie?.original_title || ''}" placeholder="e.g. Inception (Original)">
                    </div>
                </div>
                
                <div class="form-group" style="margin-bottom: 1.5rem;">
                    <label>Overview / Synopsis</label>
                    <textarea name="overview" rows="4" placeholder="Brief storyline overview...">${movie?.overview || ''}</textarea>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label>Release Date</label>
                        <input type="date" name="release_date" value="${movie?.release_date || ''}">
                    </div>
                    <div class="form-group">
                        <label>Duration (Minutes)</label>
                        <input type="number" name="duration_minutes" value="${movie?.duration_minutes || ''}" placeholder="120">
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label>Rating (0 - 10)</label>
                        <input type="number" step="0.1" name="rating" value="${movie?.rating || ''}" placeholder="8.8">
                    </div>
                    <div class="form-group">
                        <label>Age Rating</label>
                        <select name="age_rating">
                            <option value="">Select Age Rating...</option>
                            ${Object.values(AgeRating).map(ar => 
                                `<option value="${ar}" ${movie?.age_rating === ar ? 'selected' : ''}>${ar}</option>`
                            ).join('')}
                        </select>
                    </div>
                </div>

                <!-- Genre Selector Section -->
                <div class="form-group" style="margin-bottom: 2rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                        <label style="margin: 0; font-weight: 700; font-size: 0.95rem;">Genres</label>
                        <span style="font-size: 0.8rem; color: var(--text-muted);" id="selected-genre-count">${selectedGenreIds.size} selected</span>
                    </div>
                    
                    <div class="genre-chips-container" id="genre-chips-box">
                        <!-- Rendered dynamically -->
                    </div>
                </div>

                <div class="form-group" style="margin-bottom: 2rem;">
                    <label style="margin-bottom: 0.75rem;">Visibility Status</label>
                    <div class="flex items-center gap-2" style="background: var(--background); padding: 1rem 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border);">
                        <input type="checkbox" name="is_active" id="is_active" ${movie?.is_active !== false ? 'checked' : ''} style="transform: scale(1.15);">
                        <label for="is_active" style="margin:0; cursor: pointer; font-weight: 600;">Active & Visible in Catalog</label>
                    </div>
                </div>

                <hr style="border: none; border-top: 1px solid var(--border); margin: 2.5rem 0 2rem 0;">

                <!-- Poster & Backdrop Section -->
                <h3 style="margin-bottom: 1.25rem; font-family: 'Outfit', sans-serif; font-size: 1.35rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                    <span>🎨</span> Poster & Backdrop Images
                </h3>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.75rem; margin-bottom: 2.5rem;">
                    <!-- Poster Card -->
                    <div style="border: 1px solid var(--border); border-radius: 1rem; padding: 1.25rem; background: var(--surface-card); display: flex; flex-direction: column; justify-content: space-between;">
                        <div>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                                <label style="font-weight: 700; font-size: 1rem; margin: 0; color: var(--text-main);">Poster Image</label>
                                <span class="badge" style="background: rgba(255, 255, 255, 0.05); font-size: 0.75rem;">2 : 3 Ratio</span>
                            </div>

                            <div id="poster-preview-box" style="position: relative; width: 100%; height: 260px; border-radius: 0.75rem; overflow: hidden; background: var(--background); border: 2px dashed var(--border); display: flex; align-items: center; justify-content: center; margin-bottom: 1.25rem;">
                                <img id="poster-preview-img" src="${movie?.poster_path || ''}" style="width: 100%; height: 100%; object-fit: cover; ${movie?.poster_path ? '' : 'display: none;'}" alt="Poster Preview">
                                <div id="poster-placeholder" style="text-align: center; color: var(--text-muted); padding: 1rem; ${movie?.poster_path ? 'display: none;' : ''}">
                                    <span style="font-size: 2.5rem; display: block; margin-bottom: 0.5rem;">🖼️</span>
                                    <span style="font-size: 0.85rem;">No Poster Image</span>
                                </div>
                                <button type="button" id="clear-poster-btn" style="position: absolute; top: 0.5rem; right: 0.5rem; background: rgba(0,0,0,0.75); color: #fff; border: none; border-radius: 50%; width: 28px; height: 28px; cursor: pointer; display: ${movie?.poster_path ? 'flex' : 'none'}; align-items: center; justify-content: center; font-size: 0.9rem;" title="Clear Poster">&times;</button>
                            </div>

                            <div class="form-group" style="margin-bottom: 1rem;">
                                <label style="font-size: 0.85rem; font-weight: 600; margin-bottom: 0.35rem;">Upload New Poster File</label>
                                <input type="file" id="poster_file_input" accept="image/*" style="font-size: 0.85rem; padding: 0.5rem;">
                            </div>

                            <div class="form-group" style="margin-bottom: 0;">
                                <label style="font-size: 0.85rem; font-weight: 600; margin-bottom: 0.35rem;">Or Poster Image URL (poster_path)</label>
                                <input type="text" id="poster_path_input" name="poster_path" value="${movie?.poster_path || ''}" placeholder="https://... or /media/..." style="font-size: 0.85rem;">
                            </div>
                        </div>
                    </div>

                    <!-- Backdrop Card -->
                    <div style="border: 1px solid var(--border); border-radius: 1rem; padding: 1.25rem; background: var(--surface-card); display: flex; flex-direction: column; justify-content: space-between;">
                        <div>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                                <label style="font-weight: 700; font-size: 1rem; margin: 0; color: var(--text-main);">Backdrop Image</label>
                                <span class="badge" style="background: rgba(255, 255, 255, 0.05); font-size: 0.75rem;">16 : 9 Ratio</span>
                            </div>

                            <div id="backdrop-preview-box" style="position: relative; width: 100%; height: 260px; border-radius: 0.75rem; overflow: hidden; background: var(--background); border: 2px dashed var(--border); display: flex; align-items: center; justify-content: center; margin-bottom: 1.25rem;">
                                <img id="backdrop-preview-img" src="${movie?.backdrop_path || ''}" style="width: 100%; height: 100%; object-fit: cover; ${movie?.backdrop_path ? '' : 'display: none;'}" alt="Backdrop Preview">
                                <div id="backdrop-placeholder" style="text-align: center; color: var(--text-muted); padding: 1rem; ${movie?.backdrop_path ? 'display: none;' : ''}">
                                    <span style="font-size: 2.5rem; display: block; margin-bottom: 0.5rem;">🌄</span>
                                    <span style="font-size: 0.85rem;">No Backdrop Image</span>
                                </div>
                                <button type="button" id="clear-backdrop-btn" style="position: absolute; top: 0.5rem; right: 0.5rem; background: rgba(0,0,0,0.75); color: #fff; border: none; border-radius: 50%; width: 28px; height: 28px; cursor: pointer; display: ${movie?.backdrop_path ? 'flex' : 'none'}; align-items: center; justify-content: center; font-size: 0.9rem;" title="Clear Backdrop">&times;</button>
                            </div>

                            <div class="form-group" style="margin-bottom: 1rem;">
                                <label style="font-size: 0.85rem; font-weight: 600; margin-bottom: 0.35rem;">Upload New Backdrop File</label>
                                <input type="file" id="backdrop_file_input" accept="image/*" style="font-size: 0.85rem; padding: 0.5rem;">
                            </div>

                            <div class="form-group" style="margin-bottom: 0;">
                                <label style="font-size: 0.85rem; font-weight: 600; margin-bottom: 0.35rem;">Or Backdrop Image URL (backdrop_path)</label>
                                <input type="text" id="backdrop_path_input" name="backdrop_path" value="${movie?.backdrop_path || ''}" placeholder="https://... or /media/..." style="font-size: 0.85rem;">
                            </div>
                        </div>
                    </div>
                </div>

                <hr style="border: none; border-top: 1px solid var(--border); margin: 2.5rem 0 2rem 0;">
                
                <h3 style="margin-bottom: 1.25rem; font-family: 'Outfit', sans-serif; font-size: 1.35rem; color: var(--text-main);">Other Media & Video Assets</h3>
                
                ${movie && movie.media_assets && movie.media_assets.filter(a => a.asset_type !== 'poster' && a.asset_type !== 'backdrop').length > 0 ? `
                    <div class="existing-assets" style="margin-bottom: 2rem;">
                        <h4 style="margin-bottom: 1rem; color: var(--text-muted); font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.05em;">Existing Media Gallery</h4>
                        <div class="asset-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1.25rem;">
                            ${movie.media_assets.filter(a => a.asset_type !== 'poster' && a.asset_type !== 'backdrop').map(asset => `
                                <div class="asset-card" style="border: 1px solid var(--border); border-radius: 0.75rem; overflow: hidden; background: var(--surface-card); box-shadow: var(--shadow-sm);">
                                    ${asset.asset_type === 'trailer' || asset.asset_type === 'clip' || asset.asset_type === 'video'
                                        ? `<video src="${asset.url}" style="width: 100%; height: 160px; object-fit: cover; background: #000; display: block;" controls></video>`
                                        : `<img src="${asset.url}" style="width: 100%; height: 160px; object-fit: cover; display: block;" alt="${asset.asset_type}">`
                                    }
                                    <div style="padding: 0.85rem; background: var(--surface); display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border);">
                                        <div>
                                            <span class="badge badge-gold" style="font-size: 0.7rem;">${asset.asset_type}</span>
                                        </div>
                                        <button type="button" class="btn-icon delete-asset-btn" data-id="${asset.id}" style="color: var(--danger);" title="Delete Asset">
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <h4 style="margin-bottom: 0.75rem; color: var(--text-muted); font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.05em;">Upload New Asset</h4>
                <div class="file-upload-area" id="upload-area">
                    <div class="upload-icon">🍿</div>
                    <div class="upload-text">Drag & Drop Image or Video File</div>
                    <div class="upload-hint">Upload Movie Poster, Backdrop, Trailer, or Video Clip</div>
                    <input type="file" id="media_file" accept="image/*,video/*">
                </div>
                
                <div id="selected-file-info" style="display: none; margin-top: 1.25rem; padding: 1.25rem; background: var(--surface-card); border-radius: 0.75rem; border: 1px solid var(--primary); box-shadow: var(--shadow-sm);">
                    <div style="font-weight: 700; color: var(--primary); margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <span>🎬</span> <span>File Selected & Ready to Upload:</span>
                    </div>
                    <div id="file-name" style="font-weight: 600; margin-bottom: 1rem; color: var(--text-main); font-size: 1rem;"></div>
                    
                    <div style="display: flex; gap: 1rem; align-items: flex-end; flex-wrap: wrap;">
                        <div style="flex: 1; min-width: 200px;">
                            <label style="font-size: 0.85rem; font-weight: 600; display: block; margin-bottom: 0.5rem;">Select Asset Type:</label>
                            <select id="asset_type" style="width: 100%; padding: 0.75rem; border-radius: 0.5rem; border: 1px solid var(--border); background: var(--surface);">
                                <option value="trailer">🎬 Trailer Video</option>
                                <option value="clip">📼 Video Clip</option>
                                <option value="video">🎥 Full Video Asset</option>
                                <option value="still">📸 Movie Still</option>
                            </select>
                        </div>
                        <button type="button" id="upload-media-asset-btn" class="btn btn-gradient" style="padding: 0.75rem 1.75rem; display: flex; align-items: center; gap: 0.5rem;">
                            📤 Upload Asset Now
                        </button>
                    </div>
                </div>

                <div class="form-group" style="margin-top: 2.5rem; text-align: right;">
                    <button type="submit" class="btn btn-gradient" style="font-size: 1.05rem; padding: 0.875rem 2.5rem; border-radius: 3rem;">Save Movie Changes</button>
                </div>
            </form>
        </div>
    `;

    // Render interactive genre chips
    const genreChipsBox = container.querySelector('#genre-chips-box');
    const genreCountLabel = container.querySelector('#selected-genre-count');

    function renderGenreChips() {
        genreChipsBox.innerHTML = '';

        genres.forEach(g => {
            const isSelected = selectedGenreIds.has(g.id);
            const chip = document.createElement('div');
            chip.className = `genre-chip ${isSelected ? 'selected' : ''}`;
            chip.innerHTML = `
                <span>${g.name}</span>
                ${isSelected ? '<span class="chip-remove">&times;</span>' : ''}
            `;

            chip.addEventListener('click', () => {
                if (selectedGenreIds.has(g.id)) {
                    selectedGenreIds.delete(g.id);
                } else {
                    selectedGenreIds.add(g.id);
                }
                renderGenreChips();
            });

            genreChipsBox.appendChild(chip);
        });

        // Add Quick New Genre Button
        const addBtn = document.createElement('div');
        addBtn.className = 'add-genre-chip-btn';
        addBtn.innerHTML = `<span>+ Add New Genre</span>`;

        addBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            // Show inline input
            const inputWrap = document.createElement('div');
            inputWrap.className = 'inline-genre-input-wrap';
            inputWrap.innerHTML = `
                <input type="text" placeholder="Genre Name..." id="new-genre-input">
                <button type="button" class="btn btn-sm btn-gradient" style="padding: 0.25rem 0.6rem;" id="save-new-genre-btn">Add</button>
            `;

            genreChipsBox.replaceChild(inputWrap, addBtn);
            const input = inputWrap.querySelector('#new-genre-input');
            input.focus();

            async function createNewGenre() {
                const name = input.value.trim();
                if (!name) {
                    renderGenreChips();
                    return;
                }
                try {
                    const newGenre = await api.post('/genres/', { name });
                    toast.success(`Genre "${name}" created!`);
                    genres.push(newGenre);
                    selectedGenreIds.add(newGenre.id);
                } catch (err) {
                    toast.error('Failed to create genre');
                }
                renderGenreChips();
            }

            inputWrap.querySelector('#save-new-genre-btn').addEventListener('click', createNewGenre);
            input.addEventListener('keydown', (ke) => {
                if (ke.key === 'Enter') {
                    ke.preventDefault();
                    createNewGenre();
                } else if (ke.key === 'Escape') {
                    renderGenreChips();
                }
            });
        });

        genreChipsBox.appendChild(addBtn);
        if (genreCountLabel) {
            genreCountLabel.textContent = `${selectedGenreIds.size} selected`;
        }
    }

    renderGenreChips();

    // Event Bindings
    container.querySelector('#back-btn').addEventListener('click', () => {
        window.history.back();
    });

    // Poster & Backdrop Interactivity
    const posterFileInput = container.querySelector('#poster_file_input');
    const posterPathInput = container.querySelector('#poster_path_input');
    const posterPreviewImg = container.querySelector('#poster-preview-img');
    const posterPlaceholder = container.querySelector('#poster-placeholder');
    const clearPosterBtn = container.querySelector('#clear-poster-btn');

    const backdropFileInput = container.querySelector('#backdrop_file_input');
    const backdropPathInput = container.querySelector('#backdrop_path_input');
    const backdropPreviewImg = container.querySelector('#backdrop-preview-img');
    const backdropPlaceholder = container.querySelector('#backdrop-placeholder');
    const clearBackdropBtn = container.querySelector('#clear-backdrop-btn');

    posterFileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) {
            const localUrl = URL.createObjectURL(file);
            posterPreviewImg.src = localUrl;
            posterPreviewImg.style.display = 'block';
            posterPlaceholder.style.display = 'none';
            clearPosterBtn.style.display = 'flex';

            if (isEdit && params?.id) {
                toast.info('Uploading poster image to storage...');
                const pFormData = new FormData();
                pFormData.append('file', file);
                pFormData.append('asset_type', 'poster');
                pFormData.append('is_primary', 'true');
                try {
                    const uploadedAsset = await api.postMultipart(`/movies/${params.id}/assets`, pFormData);
                    if (uploadedAsset && uploadedAsset.url) {
                        posterPathInput.value = uploadedAsset.url;
                        posterPreviewImg.src = uploadedAsset.url;
                        toast.success('Poster uploaded! URL generated & ready for movie save.');
                    }
                } catch (err) {
                    console.error('Auto upload poster failed', err);
                }
            }
        }
    });

    posterPathInput.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        if (val) {
            posterPreviewImg.src = val;
            posterPreviewImg.style.display = 'block';
            posterPlaceholder.style.display = 'none';
            clearPosterBtn.style.display = 'flex';
        } else if (!posterFileInput.files.length) {
            posterPreviewImg.style.display = 'none';
            posterPlaceholder.style.display = 'block';
            clearPosterBtn.style.display = 'none';
        }
    });

    clearPosterBtn.addEventListener('click', () => {
        posterFileInput.value = '';
        posterPathInput.value = '';
        posterPreviewImg.src = '';
        posterPreviewImg.style.display = 'none';
        posterPlaceholder.style.display = 'block';
        clearPosterBtn.style.display = 'none';
    });

    backdropFileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) {
            const localUrl = URL.createObjectURL(file);
            backdropPreviewImg.src = localUrl;
            backdropPreviewImg.style.display = 'block';
            backdropPlaceholder.style.display = 'none';
            clearBackdropBtn.style.display = 'flex';

            if (isEdit && params?.id) {
                toast.info('Uploading backdrop image to storage...');
                const bFormData = new FormData();
                bFormData.append('file', file);
                bFormData.append('asset_type', 'backdrop');
                bFormData.append('is_primary', 'true');
                try {
                    const uploadedAsset = await api.postMultipart(`/movies/${params.id}/assets`, bFormData);
                    if (uploadedAsset && uploadedAsset.url) {
                        backdropPathInput.value = uploadedAsset.url;
                        backdropPreviewImg.src = uploadedAsset.url;
                        toast.success('Backdrop uploaded! URL generated & ready for movie save.');
                    }
                } catch (err) {
                    console.error('Auto upload backdrop failed', err);
                }
            }
        }
    });

    backdropPathInput.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        if (val) {
            backdropPreviewImg.src = val;
            backdropPreviewImg.style.display = 'block';
            backdropPlaceholder.style.display = 'none';
            clearBackdropBtn.style.display = 'flex';
        } else if (!backdropFileInput.files.length) {
            backdropPreviewImg.style.display = 'none';
            backdropPlaceholder.style.display = 'block';
            clearBackdropBtn.style.display = 'none';
        }
    });

    clearBackdropBtn.addEventListener('click', () => {
        backdropFileInput.value = '';
        backdropPathInput.value = '';
        backdropPreviewImg.src = '';
        backdropPreviewImg.style.display = 'none';
        backdropPlaceholder.style.display = 'block';
        clearBackdropBtn.style.display = 'none';
    });

    const fileInput = container.querySelector('#media_file');
    const fileInfo = container.querySelector('#selected-file-info');
    const fileNameDisplay = container.querySelector('#file-name');

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            const file = e.target.files[0];
            const isVideo = file.type.startsWith('video/') || /\.(mp4|mkv|webm|avi|mov|m4v|3gp|flv)$/i.test(file.name);
            
            fileNameDisplay.innerHTML = `${file.name} <span class="badge" style="margin-left: 0.5rem; background: var(--surface); font-size: 0.75rem;">${isVideo ? '📹 Video File' : '🖼️ Image File'}</span>`;
            fileInfo.style.display = 'block';

            const assetTypeSelect = container.querySelector('#asset_type');
            if (assetTypeSelect) {
                if (isVideo) {
                    assetTypeSelect.innerHTML = `
                        <option value="trailer">🎬 Trailer Video</option>
                        <option value="clip">📼 Video Clip</option>
                        <option value="video">🎥 Full Video Asset</option>
                    `;
                } else {
                    assetTypeSelect.innerHTML = `
                        <option value="poster">🖼️ Poster Image</option>
                        <option value="backdrop">🌄 Backdrop Image</option>
                        <option value="still">📸 Movie Still</option>
                    `;
                }
            }
        } else {
            fileInfo.style.display = 'none';
        }
    });

    const uploadAssetBtn = container.querySelector('#upload-media-asset-btn');
    if (uploadAssetBtn) {
        uploadAssetBtn.addEventListener('click', async () => {
            if (!fileInput.files.length) {
                toast.error('Please choose a file to upload first.');
                return;
            }

            let movieId = params?.id;
            if (!movieId) {
                toast.warning('Please save the movie first before uploading video/media assets.');
                return;
            }

            const assetType = container.querySelector('#asset_type').value;
            const uploadFormData = new FormData();
            uploadFormData.append('file', fileInput.files[0]);
            uploadFormData.append('asset_type', assetType);
            uploadFormData.append('is_primary', 'true');

            uploadAssetBtn.disabled = true;
            uploadAssetBtn.textContent = 'Uploading...';
            toast.info(`Uploading ${assetType} asset...`);

            try {
                await api.postMultipart(`/movies/${movieId}/assets`, uploadFormData);
                toast.success('Media asset uploaded successfully!');
                fileInput.value = '';
                fileInfo.style.display = 'none';
                router.navigate(`/movies/edit/${movieId}`);
            } catch (err) {
                uploadAssetBtn.disabled = false;
                uploadAssetBtn.innerHTML = '📤 Upload Asset Now';
            }
        });
    }

    container.querySelectorAll('.delete-asset-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            const assetId = btn.getAttribute('data-id');
            if (confirm('Are you sure you want to delete this asset?')) {
                try {
                    await api.delete(`/movies/assets/${assetId}`);
                    toast.success('Asset deleted successfully');
                    router.navigate(`/movies/edit/${params.id}`);
                } catch (err) {
                    // API handles error
                }
            }
        });
    });

    container.querySelector('#movie-form').addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validation check: If any file is selected in media_file but not uploaded yet
        if (fileInput.files.length > 0) {
            toast.error('You have selected a media asset file that has not been uploaded yet! Please click "Upload Asset Now" or clear your file selection before saving.');
            fileInfo.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        const formData = new FormData(e.target);
        const submitBtn = e.target.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Saving Changes...';

        let posterUrl = formData.get('poster_path')?.trim() || null;
        let backdropUrl = formData.get('backdrop_path')?.trim() || null;
        let movieId = params?.id;

        try {
            // Construct full data object
            const data = {
                title: formData.get('title')?.trim(),
                original_title: formData.get('original_title')?.trim() || null,
                overview: formData.get('overview')?.trim() || null,
                release_date: formData.get('release_date')?.trim() || null,
                duration_minutes: formData.get('duration_minutes') ? parseInt(formData.get('duration_minutes')) : null,
                rating: formData.get('rating') ? parseFloat(formData.get('rating')) : null,
                age_rating: formData.get('age_rating') || null,
                poster_path: posterUrl,
                backdrop_path: backdropUrl,
                is_active: formData.get('is_active') === 'on',
                genre_ids: Array.from(selectedGenreIds)
            };

            if (isEdit) {
                await api.put(`/movies/${movieId}`, data);
                toast.success('Movie details saved');
            } else {
                const res = await api.post('/movies/', data);
                movieId = res.id;

                // Handle poster & backdrop uploads after creation
                let updatedImages = false;
                if (posterFileInput.files.length > 0) {
                    const pFormData = new FormData();
                    pFormData.append('file', posterFileInput.files[0]);
                    pFormData.append('asset_type', 'poster');
                    pFormData.append('is_primary', 'true');
                    const resAsset = await api.postMultipart(`/movies/${movieId}/assets`, pFormData);
                    if (resAsset?.url) { data.poster_path = resAsset.url; updatedImages = true; }
                }
                if (backdropFileInput.files.length > 0) {
                    const bFormData = new FormData();
                    bFormData.append('file', backdropFileInput.files[0]);
                    bFormData.append('asset_type', 'backdrop');
                    bFormData.append('is_primary', 'true');
                    const resAsset = await api.postMultipart(`/movies/${movieId}/assets`, bFormData);
                    if (resAsset?.url) { data.backdrop_path = resAsset.url; updatedImages = true; }
                }
                if (updatedImages) {
                    await api.put(`/movies/${movieId}`, data);
                }

                toast.success('Movie created successfully');
            }

            router.navigate(`/movies/${movieId}`);
        } catch (err) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Save Movie Changes';
        }
    });

    return container;
}

