import {apiSlice} from "@/redux/features/api/apiSlice.js"
import {store} from "@/redux/store.js";

export const productApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        addProduct: builder.mutation({
            query: (data) => ({
                url: 'create-product',
                method: 'POST',
                body: data
            })
        }),
        getProduct: builder.query({
            query: (id) => ({
                url: `product/${id}`,
                method: 'GET'
            })
        }),
        getAllProducts: builder.query({
            query: (id) => ({
                url: `products`,
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${store.getState().auth.accessToken}`,
                },
            })
        }),
        searchProduct: builder.mutation({
            query: (pattern) => ({
                url: `search-product?q=${pattern}`,
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${store.getState().auth.accessToken}`,
                },
            })
        })
    })
})

export const { useAddProductMutation, useGetProductQuery, useGetAllProductsQuery, useSearchProductMutation } = productApi
