import express from "express";
import { 
    GraphQLObjectType, 
    GraphQLString, 
    GraphQLInt, 
    GraphQLList,
    GraphQLSchema, 
    GraphQLID,
    GraphQLOutputType
} from "graphql";
import { createHandler } from "graphql-http/lib/use/express";
import { User, Comment, Post } from "./db";

const app = express();
const port = 3000;

const userType: GraphQLOutputType = new GraphQLObjectType({
    name: "User",
    description: "User description",
    fields: () => ({
        _id: { type: GraphQLID },
        firstName: { type: GraphQLString },
        lastName: { type: GraphQLString },
        email: { type: GraphQLString },
    })
})

const commentType: GraphQLOutputType = new GraphQLObjectType({
    name: "Comment",
    description: "Comment description",
    fields: () => ({
        _id: { type: GraphQLID },
        content: { type: GraphQLString },
        user: { 
            type: userType, 
            resolve: async (comment) => await User.findById(comment.userId) 
        },
        post: { 
            type: postType,
            resolve: async (comment) => await Post.findById(comment.postId) 
        },
    })
})

const postType: GraphQLOutputType = new GraphQLObjectType({
    name: "Post",
    description: "Post description",
    fields: () => ({
        _id: { type: GraphQLID },
        content: { type: GraphQLString },
        user: { 
            type: userType, 
            resolve: async (post) => await User.findById(post.userId) 
        },
        comments: {
            type: new GraphQLList(commentType),
            args: { count: { type: GraphQLInt } },

            resolve: async (post, args: { count: number }) => await Comment.find(
                { postId: post._id },{}, 
                { limit: args.count }
            )
        }
    })
})

const query = new GraphQLObjectType({
    name: "RootQuery",
    description: "Root Query description",

    fields: {

        user:{ 
            type: new GraphQLList(userType),

            args: { id: { type: GraphQLID } },

            resolve: async (_, args: { id: string }) => { 
                if(args.id) return await User.find({ _id: args.id })
                return await User.find() 
            }
        },

        comment:{
            type: commentType,
            args: { id: { type: GraphQLID } },

            resolve: async (_, args: { id: string }) => { 
                return await Comment.findById(args.id)
            }
        },

        post:{
            type: postType,
            args: { id: { type: GraphQLID } },

            resolve: async (_, args: { id: string }) => { 
                return await Post.findById(args.id)
            }
        },

    }
})

const schema = new GraphQLSchema({
    query,
    mutation: null,
});

app.use(express.json());
app.use((req, res, next) => {
    console.log("request started at ", req.url, " with method :", req.method);
    next();
});
app.all("/graphql", createHandler({ schema }));

app.listen({ port }, () =>
    console.log(`🚀 Server ready at: http://localhost:${port}/graphql`),
);