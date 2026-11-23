import { getAllPosts } from "../../../services/posts.mjs"

export const handler = async (event) => {
    const posts = await getAllPosts();

    return{
        statusCode: 200,
        headers:{
            "Content-Type": "application/json",
        },
        body: JSON.stringify(posts),
    };
};