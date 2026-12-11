main()

function main() {
    // 侧边栏开关
    const sidebar = document.getElementById('sidebar');
    const sidebarBtn = document.getElementById('sidebar-btn');
    sidebarBtn.addEventListener('click', function() {
        sidebar.classList.toggle('close');
    });
}