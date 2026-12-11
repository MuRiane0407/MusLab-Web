async function loadList() {
    const res = await fetch('/api/content');
    const categories = await res.json();
    console.log(categories);

    const mainContainer = document.getElementById('main-container');

    for (let key in categories) {
        var categoryName = categories[key]['title'];
        var category = `
            <div class="container-main-category">
                <div class="container-main-category-title">
                    <a class="text-main-category-title">${categoryName}</a>
                </div>
                <div class="container-main-category-app">
        `;
        for (let i in categories[key]['app']) {
            var appCard = `
                <div class="container-app">
                    <div class="container-app-img">
                        <img src="${categories[key]['app'][i]["image_url"]}" alt="${categories[key]['app'][i]["title"]}"></img>
                    </div>
                    <div class="container-app-text">
                        <a class="text-app-title">${categories[key]['app'][i]["title"]}</a>
                        <a class="text-app-description">${categories[key]['app'][i]["description"]}</a>
                    </div>
                </div>
            `;
            category += appCard;
        }
        category += `  
                </div>
            </div>
        `;
        mainContainer.insertAdjacentHTML('beforeend', category);
    }
}

loadList()