document.addEventListener("DOMContentLoaded", function () {
    const disclaimerPopup = document.getElementById("disclaimer-popup");
    const disclaimerOkBtn = document.getElementById("disclaimer-ok-btn");
    const resultPopup = document.getElementById("result-popup");
    const resultOkBtn = document.getElementById("result-ok-btn");

    // Show warning pop-up on every visit/refresh unless the result pop-up is already shown
    if (!resultPopup && disclaimerPopup) {
        disclaimerPopup.style.display = "flex";
    }

    if (disclaimerOkBtn && disclaimerPopup) {
        disclaimerOkBtn.addEventListener("click", function () {
            disclaimerPopup.style.display = "none";
        });
    }

    if (resultOkBtn && resultPopup) {
        resultOkBtn.addEventListener("click", function () {
            resultPopup.style.display = "none";
        });
    }
});

