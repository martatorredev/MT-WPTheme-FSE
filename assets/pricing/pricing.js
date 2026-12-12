document.addEventListener('DOMContentLoaded', () => {
    const pricing = document.querySelector('.prices');

    if (!pricing) return;

    const cards = [...pricing.querySelectorAll(':scope > .wp-block-column')];
    const monthlyPrices = [39, 99, 199];

    const annualUrls = [
        'https://martatorre.dev/contacto/', // Esencial
        'https://martatorre.dev/contacto/', // Profesional
        'https://martatorre.dev/contacto/'  // Ecommerce
    ];

    if (cards.length !== monthlyPrices.length) return;

    const plans = cards.map((card, index) => {
        const price = card.querySelector('.mt-plan-price');
        const link = card.querySelector('.wp-block-button__link');

        if (!price || !price.nextElementSibling || !link) {
            return null;
        }

        return {
            price,
            period: price.nextElementSibling,
            link,
            monthly: monthlyPrices[index],
            annualHref: annualUrls[index],
            href: link.getAttribute('href'),
            label: link.innerHTML
        };
    });

    if (plans.some(plan => !plan)) return;

    const format = new Intl.NumberFormat('es-ES', {
        maximumFractionDigits: 2
    });

    const selector = document.createElement('fieldset');

    selector.className = 'mt-billing-selector';

    selector.innerHTML = `
        <legend class="screen-reader-text">
            Periodicidad de facturación
        </legend>
        <div class="mt-billing-options">
            <label>
                <input type="radio" name="mt-billing"
                       value="monthly" checked>
                <span>Mensual</span>
            </label>
            <label>
                <input type="radio" name="mt-billing"
                       value="annual">
                <span>Anual</span>
            </label>
        </div>
        <p class="mt-billing-saving">
            Un mes gratis con el pago anual
        </p>
    `;

    pricing.before(selector);

    const announcement = document.createElement('p');

    announcement.className = 'screen-reader-text';
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');

    selector.after(announcement);

    selector.addEventListener('change', event => {
        if (event.target.name !== 'mt-billing') return;

        const annual = event.target.value === 'annual';

        plans.forEach(plan => {
            const total = plan.monthly * 11;
            const equivalent = total / 12;

            plan.price.textContent =
                format.format(annual ? equivalent : plan.monthly) + ' €';

            plan.period.textContent = annual
                ? `${format.format(total)} € al año + IVA`
                : 'Al mes + IVA';

            if (annual) {
                plan.link.setAttribute('href', plan.annualHref);
                plan.link.removeAttribute('aria-disabled');
                plan.link.innerHTML = plan.label;
            } else {
                plan.link.setAttribute('href', plan.href);
                plan.link.removeAttribute('aria-disabled');
                plan.link.innerHTML = plan.label;
            }
        });

        announcement.textContent = annual
            ? 'Mostrando precios anuales con un mes gratis. El precio destacado es el equivalente mensual.'
            : 'Mostrando precios con facturación mensual.';
    });
});
