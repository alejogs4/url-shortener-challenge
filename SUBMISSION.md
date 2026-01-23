# Submission

## Setup
```bash
docker-compose up
```
open `http://localhost:3000/`

## What I Did
I implemented basic functionality based on what was described in the technical challenge PDF and in the repository's README

- shorten url
- list of shortened urls

These pages use all the required API endpoints to shorten, list and see the original urls

### Technical decisions
- **Use PostgreSQL**: I chose it due to familiarity, query time is fast due to `shortCode` indexing
- **Use of hexagonal architecture**: Due to its characteristics this architecture allows separation of concerns, everything related to the application domain is encapsulated so any further decision change is easily implemented, this includes changing http framework (express js) or database driver

### Technical challenges
- [X] Unique code generation
- [] Redirect caching
- [X] Efficient click counting
- [X] Advanced UX

- **Unique code generation**: Hash maps in their implementation use three main components: an array, a hash function that maps to an index in that array, and to handle collisions an auxiliary array to put all the elements that collide after applying the hash function.

The same principle was applied here, a hash function of 8 characters gives us ~4.3 billion possible combinations and in case two or more urls map to the same hash a consecutive number is added to the end of the hash

- **Efficient click counting**: I considered buffering at first, buffering would give the advantage that `n` number of interactions could be inserted as batch instead of one by one, however this approach presents the challenge that since it is a very common operation our registry or row would be constantly blocked by the need of a transaction over the updated registries bringing us a scalability challenge at database level.

Therefore, I chose an event sourcing approach, every item in the database is treated as an immutable object, no updates but simply appending new entries, in this case the table `UrlClickEvent` receives a new entry each time a user asks for redirection thus adding a new entry doesn't need transaction therefore no isolation protection allowing this process to be fast and scalable since in case of need we can horizontally scale the system adding more database instances.

The stats presented to the user are calculated on the fly instead rather than a value saved on disk, this is done thanks to the fact that `shortCode` field has an index on it allowing fast information retrieval. The tradeoff is an increase on processing time when listing the urls.

In terms of storage usage in case of detect the need we can evaluate a consolidation process that recurrently reduce the storage usage 

- **Advanced UX**: Loading states added for submit and optimistic UI to improve user experience in the frontend

## What I Would Do With More Time

### Caching layer
For this kind of application computing time is not high since data inserted or retrieved is not processed, so an in-memory caching might be suitable since horizontal application scalability might not be necessary but database replication to minimize the time to retrieve info in the database, however if the need of horizontal scalability at application level is detected this should change to a cache server like Redis so this option is supported.

In any case, I would choose LFU as the eviction policy so those keys most hit stay on cache to minimize the possibility of application slowdown due to recomputing its hash or its database retrieval

### Security
- Rate limitings to avoid abuse in hash codes generations
- More robust URL validations eg: locahost urls

### Observability
- Better logging, use proper logger instead of console.*

## AI Usage

Examples added in `./.cursor` folder
Specs used as baseline for project generation in `specs` folder

## Feedback

The project difficulty is fine for the position and time, however the only thing I would improve is how much is given to me from the start. A good portion of my work was to configure the project to make it runnable, that means configuring docker. If this is part of the evaluation it is alright, otherwise it takes good time that might be used to complete more technical features
