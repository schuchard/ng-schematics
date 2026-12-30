# Angular Tailwind CSS Schematic

## Migration

This Angular 8 generator is unmaintained. It installs a custom webpack builder, PurgeCSS and older Tailwind configuration. For current Angular projects use [Angular's Tailwind guide](https://angular.dev/guide/tailwind) and `ng add tailwindcss`.

For existing projects, first compare the build and serve targets with a fresh application of the same Angular version. Preserve unrelated webpack changes. Migrate Tailwind configuration and styles, then remove obsolete builder and PurgeCSS entries only after the production build and a visual check pass.

## Historical documentation for Angular 8

A schematic that makes it easy to use Tailwind CSS with Angular projects. Tailwind CSS provides low-level utility classes that let you build completely custom designs without ever leaving your HTML.

[![npm](https://img.shields.io/npm/v/tailwindcss-schematic.svg)](https://www.npmjs.com/package/tailwindcss-schematic)

🌎[Live Demo](https://ng-tailwind.netlify.com)

🔗[Tailwind](https://tailwindcss.com/)

🤔[Why Tailwind](https://tailwindcss.com/#what-is-tailwind)

## Demo App
<a href="https://ng-tailwind.netlify.com" align="center"><img src="https://user-images.githubusercontent.com/10186449/71378551-256bed00-25c0-11ea-94d9-327fab8c50d8.png">
</a>

## Getting Started

```bash
ng add tailwindcss-schematic
```

- add all the files, packages, and configuration to use Tailwind CSS with Angular.

### Demo page

```bash
ng g tailwindcss-schematic:demo
```

- overwrite a chosen file completely with HTML containing Tailwind CSS markup.
- prompt for a path to an `*.html` file.
- press enter to select the `app.component.html` for your default project.

An example [repo](https://github.com/schuchard/ng-tailwindcss-demo) can be viewed live [here](https://ng-tailwind.netlify.com).
