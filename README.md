# Daily quote

Shows one programming quote per day from a small SQLite collection; visitors can like it. Runs on [Bun](https://bun.sh) with no dependencies (`bun:sqlite`, `Bun.serve`).

## Setup

```sh
bun install
cp config.example.toml config.toml
bun start
```

Then open http://localhost:7319.

## Configuration

Everything lives in `config.toml` (not committed; start from `config.example.toml`):

```toml
[server]
host = "0.0.0.0"
port = 7319

[database]
path = "quotes.sqlite"
```

Environment variables are not read. To run a second copy, point it at another file: `bun src/server.ts --config other.toml`.

The database is created and filled with the starter quotes on first start.

## Tests

```sh
bun test
```
