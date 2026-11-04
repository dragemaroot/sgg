import Base from "./Base";
import Record from "./Record";
import Origin from "./Origin";
import Responsible from "./Responsible";
import Book from "./Book";
import Destination from "./Destination";
import User from "./User";

import VersionApp from "./versionApp";

export const recordDB = new Record();
export const originDB = new Origin();
export const responsibleDB = new Responsible();
export const bookDB = new Book();
export const destinationDB = new Destination();
export const userDB = new User();
export const guestUserDB = new Base().link("guestUsers");

export const versionAppDB = new VersionApp();
