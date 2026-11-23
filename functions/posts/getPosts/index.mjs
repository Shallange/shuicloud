import { getAllPosts } from "../../../services/posts.mjs"

export const handler = async (event) => {
    const username = event.queryStringParameters?.username;
    const posts = await getAllPosts(username);

    return{
        statusCode: 200,
        headers:{
            "Content-Type": "application/json",
        },
        body: JSON.stringify(posts),
    };
};