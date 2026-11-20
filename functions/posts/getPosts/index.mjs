export const handler = async (event) => {
    return{
        statusCode: 200,
        headers:{
            "Content-Type": "applications/json",
        },
        body: JSON.stringify([]),
    };
};