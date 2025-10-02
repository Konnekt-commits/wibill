import {apiSlice} from "@/redux/features/api/apiSlice.js"
import {store} from "@/redux/store.js";

export const customerApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        addCustomer: builder.mutation({
            query: (data) => ({
                url: 'create-customer',
                method: 'POST',
                body: data,
                headers: {
                    Authorization: `Bearer ${store.getState().auth.accessToken}`,
                },
            })
        }),
        getCustomer: builder.query({
            query: (id) => ({
                url: `show-customer/${id}`,
                method: 'GET'
            })
        }),
        getAllCustomer: builder.query({
            query: (id) => ({
                url: `customers`,
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${store.getState().auth.accessToken}`,
                },
            })
        }),
        searchCustomer: builder.mutation({
            query: (pattern) => ({
                url: `search-customer?q=${pattern}`,
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${store.getState().auth.accessToken}`,
                },
            })
        })
    })
})

export const { useAddCustomerMutation, useGetCustomerQuery,useGetAllCustomerQuery, useSearchCustomerMutation } = customerApi
