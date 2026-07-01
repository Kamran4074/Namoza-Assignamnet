// Initialize dataLayer for GTM
window.dataLayer = window.dataLayer || [];

const consultationForm = document.getElementById('consultationForm');
const thankYouState = document.getElementById('thankYouState');

consultationForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const patientName = document.getElementById('name').value;
    const phoneNumber = document.getElementById('phone').value;

    window.dataLayer.push({
        'event': 'consultation_form_submitted',
        'form_name': 'consultation',
        'patient_name': patientName,
        'phone_number': phoneNumber,
        'source': 'landing_page',
        'clinic_preference': 'Bengaluru'
    });

    console.log('GTM Event Fired:', {
        'event': 'consultation_form_submitted',
        'form_name': 'consultation',
        'patient_name': patientName,
        'phone_number': phoneNumber,
        'source': 'landing_page',
        'clinic_preference': 'Bengaluru'
    });

    consultationForm.style.display = 'none';
    thankYouState.classList.add('show');
});

window.addEventListener('load', function() {
    consultationForm.style.display = 'block';
    thankYouState.classList.remove('show');
    lucide.createIcons();
});
