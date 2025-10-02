import {createApi, fetchBaseQuery} from "@reduxjs/toolkit/query/react"
import { userLoggedIn} from "@/redux/features/auth/authSlice.js";
import {getTokenFromLocalStorage, setTokenToLocalStorage} from "@/redux/utils.js";
import {store} from "@/redux/store.js";

export const apiSlice = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
        baseUrl: process.env.NODE_ENV === 'production' ? process.env.NEXT_PUBLIC_SERVER_URI : 'http://localhost:8000/api/v1/'
    }),
    endpoints: (builder) => ({
        refreshToken: builder.query({
            query: (data) => ({
                url: 'refresh',
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${getTokenFromLocalStorage('refresh-token')}`,
                },

                // credentials: 'include'
            }),
            async onQueryStarted(arg, { queryFulfilled, dispatch}){
                try {
                    const result = await queryFulfilled
                    setTokenToLocalStorage('access-token', result.data.accessToken)
                    setTokenToLocalStorage('refresh-token', result.data.refreshToken)
                    dispatch(
                        userLoggedIn({
                            accessToken: result.data.accessToken,
                            refreshToken: result.data.refreshToken,
                            user: result.data.user
                        })
                    )
                } catch (e) {
                    console.log(e)
                }
            }
        }),

        loadUser: builder.query({
            query: (data) => ({
                url: 'me',
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${store.getState().auth.accessToken}`,
                },
                // credentials: 'include'
            }),

        })
    })
})

export const { useRefreshTokenQuery, useLoadUserQuery} = apiSlice
