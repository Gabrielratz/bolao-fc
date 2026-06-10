document.querySelectorAll('.prediction-form').forEach(form => {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(form);

        const body = {
            homeScorePrediction: formData.get('homeScorePrediction'),
            awayScorePrediction: formData.get('awayScorePrediction')
        };

        const msg = form.closest('.card').querySelector('.msg');

        // loading state (feedback imediato)
        msg.className = "msg show loading";
        msg.textContent = "Enviando palpite...";

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });

            const data = await response.json();

            msg.classList.add("show");

            if (data.success) {
                msg.className = "msg show success";
                msg.textContent = data.message || "Palpite enviado com sucesso!";

                form.querySelectorAll('input').forEach(i => i.disabled = true);

                const btn = form.querySelector('button');
                btn.disabled = true;
                btn.textContent = 'Palpite enviado ✓';

            } else {
                msg.className = "msg show error";
                msg.textContent = data.message || "Erro ao enviar palpite";
            }

        } catch (err) {
            msg.className = "msg show error";
            msg.textContent = "Erro de conexão. Tente novamente.";
        }
    });
});