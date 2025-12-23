// State Management & LocalStorage Logic
const FitConnect = (() => {
    // Initial Sample Data
    const INITIAL_DATA = {
        users: [
            { id: '1', name: 'John Doe', email: 'john@example.com', password: 'password', role: 'client' },
            { id: '2', name: 'Sarah Wilson', email: 'sarah@fit.com', password: 'password', role: 'coach', category: 'Yoga', bio: 'Expert Yoga instructor with 10 years experience.', price: 50, rating: 4.8, reviewsCount: 12, avatar: 'coach1' },
            { id: '3', name: 'Mike Ross', email: 'mike@fit.com', password: 'password', role: 'coach', category: 'Gym', bio: 'Certified personal trainer focused on strength and conditioning.', price: 40, rating: 4.9, reviewsCount: 8, avatar: 'coach2' },
            { id: '4', name: 'Elena Gilbert', email: 'elena@fit.com', password: 'password', role: 'coach', category: 'Nutrition', bio: 'Nutritionist helping you achieve health goals through diet.', price: 60, rating: 4.7, reviewsCount: 15, avatar: 'coach3' }
        ],
        services: [
            { id: 's1', coachId: '2', name: 'Vinyasa Flow', description: 'Dynamic movement linked with breath.', price: 50, duration: '60 min' },
            { id: 's2', coachId: '2', name: 'Hatha Balance', description: 'Traditional yoga poses focused on physical and mental health.', price: 45, duration: '60 min' },
            { id: 's3', coachId: '3', name: 'Weightlifting 101', description: 'Learn the fundamentals of heavy lifting.', price: 40, duration: '45 min' },
            { id: 's4', coachId: '4', name: 'Weight Loss Plan', description: 'Personalized meal plans and consultations.', price: 150, duration: 'Monthly' }
        ],
        bookings: [],
        reviews: [
            { id: 'r1', coachId: '2', clientId: '1', rating: 5, comment: 'Amazing class! Feel so relaxed.', date: '2025-12-20' },
            { id: 'r2', coachId: '3', clientId: '1', rating: 4, comment: 'Great workout, very challenging.', date: '2025-12-21' }
        ]
    };

    // Core storage methods
    const load = (key) => JSON.parse(localStorage.getItem(`fitconnect_${key}`));
    const save = (key, data) => localStorage.setItem(`fitconnect_${key}`, JSON.stringify(data));

    // Initialize data if not exists
    const init = () => {
        if (!localStorage.getItem('fitconnect_users')) {
            save('users', INITIAL_DATA.users);
            save('services', INITIAL_DATA.services);
            save('bookings', INITIAL_DATA.bookings);
            save('reviews', INITIAL_DATA.reviews);
        }
    };

    init();

    return {
        // Auth
        getUsers: () => load('users'),
        register: (user) => {
            const users = load('users');
            const newUser = { id: Date.now().toString(), ...user };
            users.push(newUser);
            save('users', users);
            return newUser;
        },
        login: (email, password) => {
            const users = load('users');
            const user = users.find(u => u.email === email && u.password === password);
            if (user) {
                sessionStorage.setItem('fitconnect_current_user', JSON.stringify(user));
                return user;
            }
            return null;
        },
        logout: () => {
            sessionStorage.removeItem('fitconnect_current_user');
            window.location.href = 'index.html';
        },
        getCurrentUser: () => JSON.parse(sessionStorage.getItem('fitconnect_current_user')),

        // Data Retrieval
        getCoaches: () => load('users').filter(u => u.role === 'coach'),
        getCoachById: (id) => load('users').find(u => u.id === id),
        getServicesByCoach: (coachId) => load('services').filter(s => s.coachId === coachId),
        
        // Services Management
        addService: (service) => {
            const services = load('services');
            const newService = { id: Date.now().toString(), ...service };
            services.push(newService);
            save('services', services);
            return newService;
        },
        deleteService: (id) => {
            const services = load('services').filter(s => s.id !== id);
            save('services', services);
        },

        // Bookings
        addBooking: (booking) => {
            const bookings = load('bookings');
            const newBooking = { id: Date.now().toString(), ...booking, status: 'pending', date: new Date().toISOString() };
            bookings.push(newBooking);
            save('bookings', bookings);
            return newBooking;
        },
        getBookings: () => load('bookings'),
        getBookingsForUser: (userId) => {
            const user = load('users').find(u => u.id === userId);
            if (user.role === 'client') {
                return load('bookings').filter(b => b.clientId === userId);
            } else {
                return load('bookings').filter(b => b.coachId === userId);
            }
        },

        // Reviews
        addReview: (review) => {
            const reviews = load('reviews');
            const newReview = { id: Date.now().toString(), ...review, date: new Date().toISOString().split('T')[0] };
            reviews.push(newReview);
            save('reviews', reviews);
            return newReview;
        },
        getReviewsForCoach: (coachId) => load('reviews')
            .filter(r => r.coachId === coachId)
            .map(r => {
                const users = load('users');
                const client = users.find(u => u.id === r.clientId);
                return { ...r, clientName: client ? client.name : 'Unknown' };
            })
    };
})();
