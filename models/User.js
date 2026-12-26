import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "სახელი აუცილებელია"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "ელ-ფოსტა აუცილებელია"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "პაროლი აუცილებელია"],
      minlength: [6, "პაროლი უნდა შეიცავდეს მინიმუმ 6 სიმბოლოს"],
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    bio: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

export default mongoose.model("User", userSchema);
