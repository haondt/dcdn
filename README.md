# dcdn

`dcdn` is a command-line tool for pulling individual files out of npm packages. Similar to how you might reference a single file from a cdn like unpkg or jsdelivr, this allows you to 'de-CDN' your app.

## Features

- **Local Asset Management:** Keep your front-end dependencies locally, reducing reliance on external CDNs.
- **Selective File Copying:** Only include the files you need from a package.
- **Easy to Use:** Simple commands for initializing, adding, installing, removing, and updating packages.
- **Bun-Powered:** Fast and efficient, built on top of the Bun runtime.

## Installation

Install `dcdn` globally using Bun:

```sh
bun add -g https://gitlab.com/haondt/dcdn.git
```

## Getting Started

1.  **Initialize your project:**

    ```sh
    dcdn init
    ```

    This will create a `dcdn.json` file in your project root, where you can configure the output directory for your assets. By default, it's set to `static/vendor`.

2.  **Add a package:**

    ```sh
    dcdn add bulma@latest/css/bulma.min.css
    ```

    This command will:
    - Add `bulma` to your `package.json` if it's not already there.
    - Copy the `css/bulma.min.css` file to your specified output directory.
    - Update `dcdn.json` with the new dependency.

3.  **Install all dependencies:**

    If you've cloned a project that uses `dcdn`, you can install all the necessary assets with a single command:

    ```sh
    dcdn install
    ```

## Commands

| Command   | Alias | Description                                                                |
| :-------- | :---- | :------------------------------------------------------------------------- |
| `init`    |       | Initializes a new `dcdn.json` configuration file.                          |
| `add`     |       | Adds a new package and copies the specified file to your output directory. |
| `install` | `i`   | Installs all packages listed in `dcdn.json` and copies the files.          |
| `remove`  |       | Removes a package or a specific file from your project.                    |
| `update`  |       | Updates all packages or a specific package to the latest version.          |

### `dcdn init`

Initializes a new project. You can specify an output directory or use the default (`static/vendor`).

```sh
dcdn init [output-directory]
```

### `dcdn add`

Adds a package and copies a specific file to your output directory.

```sh
dcdn add <package>[@<version>][/<path/to/file>]
```

**Examples:**

```sh
# Add the latest version of Bulma's CSS
dcdn add bulma/css/bulma.min.css

# Add a specific version of Font Awesome's CSS
dcdn add @fontawesome/fontawesome-free@6.4.2/css/all.min.css

# Add several files at once
dcdn add bulma/css/bulma.min.css bulma/css/bulma.css

# Add every file matching a glob
dcdn add 'bulma/sass/base/*.scss'
dcdn add '@fortawesome/fontawesome-free/webfonts/**/*.woff2'
```

**Globs:** the path portion may be a glob (`*`, `**`, `?`, `[...]`, `{a,b}`). Always quote it, otherwise your shell tries to expand it first. The glob is expanded once, when you run `add`, and the individual matching files are what get saved to `dcdn.json`. Re-running `install` or `update` will therefore not pick up new files that match the glob; re-run `add` for that. Dotfiles (and files inside dot-directories) are not matched by globs; add them by their exact path. A glob that matches nothing is an error.

### `dcdn install`

Installs all dependencies listed in `dcdn.json` and copies the necessary files to your output directory.

```sh
dcdn install
```

### `dcdn remove`

Removes a specific file from a package. If it's the last file from that package, it will also remove the package from your dependencies.

```sh
dcdn remove <package>[@<version>][/<path/to/file>]

# Remove every stored file matching a glob (quote it)
dcdn remove 'bulma/sass/base/*.scss'
```

Globs are matched against the files already listed for that package in `dcdn.json`. If nothing matches, it's an error.

### `dcdn update`

Updates all packages to their latest versions, or updates a specific package if provided.

```sh
# Update all packages
dcdn update

# Update a specific package
dcdn update <package>[@<version>][/<path/to/file>]
```

## Configuration

The `dcdn.json` file describes the project dependencies.

```json
{
    "output": "static/vendor",
    "npm": {
        "bulma": ["css/bulma.min.css"],
        "@fortawesome/fontawesome-free": ["css/all.min.css"]
    }
}
```

## Development

To contribute to `dcdn`, you can set up a local development environment:

1.  **Clone the repository:**

    ```sh
    git clone https://gitlab.com/haondt/dcdn.git
    cd dcdn
    ```

2.  **Install dependencies:**

    ```sh
    bun install
    ```

3.  **Link the package:**

    This allows you to run the `dcdn` command globally using your local development version.

    ```sh
    bun link
    ```

4.  **Run tests:**

    ```sh
    bun test
    ```

5.  **Unlink the package:**

    When you're done with development, you can unlink the package.

    ```sh
    bun unlink
    ```

## Uninstall

To uninstall `dcdn` from your system, run:

```sh
bun remove -g dcdn
```
