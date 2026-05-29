// Service hosts are configurable at build time via Vite env vars so the same
// build can target local dev, docker-compose, or a deployed environment.
// Defaults match the local docker-compose / `mvn spring-boot:run` ports.
const env = import.meta.env
const AUTH_HOST = env.VITE_AUTH_API_URL || 'http://localhost:8081'
const INVENTORY_HOST = env.VITE_INVENTORY_API_URL || 'http://localhost:8082'
const WAITING_ROOM_HOST = env.VITE_WAITINGROOM_API_URL || 'http://localhost:8083'
const BOOKING_HOST = env.VITE_BOOKING_API_URL || 'http://localhost:8084'
const PAYMENT_HOST = env.VITE_PAYMENT_API_URL || 'http://localhost:8085'

export const API_BASE_URLS = {
    AUTH: `${AUTH_HOST}/api/auth`,
    INVENTORY: `${INVENTORY_HOST}/api/inventory/events`,
    WAITING_ROOM: `${WAITING_ROOM_HOST}/api/waitingroom`,
    BOOKING: `${BOOKING_HOST}/api/booking`,
    PAYMENT: `${PAYMENT_HOST}/api/payments`,
}

export const API_ENDPOINTS = {
    // === Auth endpoints ===
    SIGNUP: `${API_BASE_URLS.AUTH}/signup`,
    LOGIN: `${API_BASE_URLS.AUTH}/login`,
    VERIFY_FIREBASE_TOKEN: `${API_BASE_URLS.AUTH}/verify-firebase-token`,
    REFRESH_TOKEN: `${API_BASE_URLS.AUTH}/refresh-token`,
    LOGOUT: `${API_BASE_URLS.AUTH}/logout`,
    LOGOUT_ALL: (userId) => `${API_BASE_URLS.AUTH}/logout-all/${userId}`,
    VALIDATE_TOKEN: `${API_BASE_URLS.AUTH}/validate-token`,
    GET_USER: (userId) => `${API_BASE_URLS.AUTH}/user/${userId}`,
    RATE_LIMIT_INFO: (email) => `${API_BASE_URLS.AUTH}/rate-limit/${email}`,
    LOGIN_HISTORY: (userId) => `${API_BASE_URLS.AUTH}/login-history/${userId}`,
    ACTIVE_SESSIONS: (userId) => `${API_BASE_URLS.AUTH}/active-sessions/${userId}`,

    // === Inventory endpoints ===
    GET_EVENTS: `${API_BASE_URLS.INVENTORY}`,
    GET_EVENT: (eventId) => `${API_BASE_URLS.INVENTORY}/${eventId}`,
    CREATE_EVENT: `${API_BASE_URLS.INVENTORY}`,
    UPDATE_EVENT: (eventId) => `${API_BASE_URLS.INVENTORY}/${eventId}`,
    DELETE_EVENT: (eventId) => `${API_BASE_URLS.INVENTORY}/${eventId}`,
    // Called by the booking-service, not the frontend
    RESERVE_TICKETS: (eventId, quantity) => `${API_BASE_URLS.INVENTORY}/${eventId}/reserve?quantity=${quantity}`,

    // === Waiting Room endpoints ===
    JOIN_QUEUE: `${API_BASE_URLS.WAITING_ROOM}/join`,
    GET_POSITION: (userId, eventId) => `${API_BASE_URLS.WAITING_ROOM}/position/${userId}?eventId=${eventId}`,
    GET_STATUS: (eventId) => `${API_BASE_URLS.WAITING_ROOM}/status?eventId=${eventId}`,
    LEAVE_QUEUE: `${API_BASE_URLS.WAITING_ROOM}/leave`,
    ADMIT_BATCH: `${API_BASE_URLS.WAITING_ROOM}/admit`,

    // === Booking endpoints ===
    CREATE_BOOKING: `${API_BASE_URLS.BOOKING}`,
    GET_BOOKINGS: `${API_BASE_URLS.BOOKING}/user`,
    GET_BOOKING: (bookingId) => `${API_BASE_URLS.BOOKING}/${bookingId}`,
    CONFIRM_BOOKING: (bookingId) => `${API_BASE_URLS.BOOKING}/${bookingId}/confirm`,
    CANCEL_BOOKING: (bookingId) => `${API_BASE_URLS.BOOKING}/${bookingId}/cancel`,
}
