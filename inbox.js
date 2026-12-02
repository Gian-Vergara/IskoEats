const sidebar = document.getElementById("Sidebar");
const openSideTriggers = document.querySelectorAll(".openside");

openSideTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
        const isOpen = sidebar.classList.toggle("active");
        trigger.setAttribute("aria-expanded", String(isOpen));
    });
});

document.addEventListener("click", function (event) {
    if (!(event.target instanceof Element)) {
        return;
    }

    if (!sidebar.contains(event.target) && !event.target.closest(".openside")) {
        sidebar.classList.remove("active");
        openSideTriggers.forEach(function (trigger) {
            trigger.setAttribute("aria-expanded", "false");
        });
    }
});

document.querySelectorAll("#sidebarcontents a").forEach(function (link) {
    link.addEventListener("click", function (event) {
        const box = link.querySelector(".side-options");
        const rect = box.getBoundingClientRect();
        const ripple = document.createElement("span");

        ripple.className = "ripple";
        ripple.style.left = event.clientX - rect.left - 10 + "px";
        ripple.style.top = event.clientY - rect.top - 10 + "px";
        box.appendChild(ripple);

        window.setTimeout(function () {
            ripple.remove();
        }, 600);
    });
});