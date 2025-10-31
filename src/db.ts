import mongoose from "mongoose";

mongoose.connect("mongodb://localhost:27017/graphql_demo");

const userSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    email: String,
}, { timestamps: true });

const postSchema = new mongoose.Schema({
    content: String,
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

const commentSchema = new mongoose.Schema({
    content: String,
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    postId: { type: mongoose.Schema.Types.ObjectId, ref: "Post" },
}, { timestamps: true });

export const User = mongoose.model("User", userSchema);
export const Post = mongoose.model("Post", postSchema);
export const Comment = mongoose.model("Comment", commentSchema);