export default function Logout() {
    const handleLogout = async () => {
        const csrfToken = document
            .querySelector('meta[name="csrf-token"]')
            ?.getAttribute('content');

        const response = await fetch('/logout', {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': csrfToken,
                'Accept': 'application/json',
            },
        });

        if (response.ok || response.redirected) {
            window.location.href = '/login';
        }
    };

    return (
        <button type="button" onClick={handleLogout}>
            Odhlásit se
        </button>
    );
}
