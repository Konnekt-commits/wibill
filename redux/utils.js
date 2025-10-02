export const getTokenFromLocalStorage = (type) => {
    if (typeof window !== 'undefined' && window.localStorage) {
        const token = localStorage.getItem(type)
        if (!token){
            console.log('from environment file')
            return type === 'access-token'
                ? process.env.NEXT_PUBLIC_ACCESS_TOKEN
                : process.env.NEXT_PUBLIC_REFRESH_TOKEN
        }
        console.log('from local storage')
        return token
    }

};

export const setTokenToLocalStorage = (type, value) => {
    if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(type, value)
    }
};
