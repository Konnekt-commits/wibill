import { apiSlice } from "@/redux/features/api/apiSlice.js"
import {userLoggedIn, userLoggedOut} from "@/redux/features/auth/authSlice.js";

export const authApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        login: builder.mutation({
            query: ({ email, password }) => ({
                url: 'login',
                method: 'POST',
                body: {
                    email,
                    password
                },
                // credentials: 'include'
            }),
            async onQueryStarted(arg, {queryFulfilled, dispatch}){
                try {
                    const result = await queryFulfilled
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
        logOut: builder.query({
            query: () => ({
                url: 'logout',
                method: 'GET',
                // credentials: 'include'
            }),
            async onQueryStarted (arg, { queryFulfilled, dispatch}) {
                try {
                    dispatch(
                        userLoggedOut
                    )
                }catch (e) {
                    console.log(e)
                }
            }
        }),
    })
})

export const { useLoginMutation, useLogOutQuery } = authApi
