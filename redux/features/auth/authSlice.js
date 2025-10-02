import { createSlice, PayloadAction}  from "@reduxjs/toolkit"

const initialState = {
    accessToken: '',
    refreshToken: '',
    user: ''
}

const authSlice = createSlice({

    name: 'auth',
    initialState,
    reducers: {
        userRegistration: (state, action) => {
            state.accessToken = action.payload.accessToken
            state.refreshToken = action.payload.refreshToken
        },
        userLoggedIn: (state, action) => {
            state.accessToken = action.payload.accessToken
            state.refreshToken = action.payload.refreshToken
            state.user = action.payload.user
        },
        userLoggedOut: (state) => {
            state.accessToken = ''
            state.refreshToken = ''
            state.user = ''
        }
    }
})

export const { userRegistration,userLoggedIn,userLoggedOut } = authSlice.actions

export default authSlice.reducer
