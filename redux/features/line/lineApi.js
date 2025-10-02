import {apiSlice} from "@/redux/features/api/apiSlice.js"
import {store} from "@/redux/store.js";

export const lineApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        addProductItems: builder.mutation({
            query: (data) => ({
                url: 'create-document-items',
                method: 'POST',
                body: data,
                headers: {
                    Authorization: `Bearer ${store.getState().auth.accessToken}`,
                },
            })
        }),
        getProductItems: builder.query({
            query: (id) => ({
                url: `product/${id}`,
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${store.getState().auth.accessToken}`,
                },
            })
        })
    })
})

export const { useAddProductItemsMutation, useGetProductItemsQuery } = lineApi
