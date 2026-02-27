const form = document.getElementById("formRegistro");
let n1, n2;

function genCaptcha() {
    n1 = Math.floor(Math.random() * 10);
    n2 = Math.floor(Math.random() * 10);
    document.getElementById("pregunta").innerText = `¿Cuánto es ${n1} + ${n2}?`;
}
genCaptcha();

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    document.querySelectorAll(".error").forEach(el => el.innerText = "");
    
    const captchaVal = document.getElementById("captcha").value;
    if (parseInt(captchaVal) !== (n1 + n2)) {
        document.querySelector('[data-error-for="captcha"]').innerText = "Captcha incorrecto";
        return;
    }

    const formData = {
        nombre: form.nombre.value,
        email: form.email.value,
        telefono: form.telefono.value,
        password: form.password.value,
        password2: form.password2.value,
        terminos: form.terminos.checked,
        website: form.website.value,
        captcha: parseInt(captchaVal),
        captchaExpected: n1 + n2
    };

    const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
    });

    const data = await res.json();
    document.getElementById("status").innerText = data.message;

    if (data.errors) {
        for (const key in data.errors) {
            document.querySelector(`[data-error-for="${key}"]`).innerText = data.errors[key];
        }
    } else if (res.ok) {
        form.reset();
        genCaptcha();
    }
});