# Art Institute Gallery - React Internship Assignment

A React application built with Vite and TypeScript that displays artwork data from the Art Institute of Chicago API. This project implements server-side pagination and persistent row selection using PrimeReact.

## 🚀 Features

- **Server-Side Pagination**: Fetches artwork data dynamically from the API as you navigate pages.
- **Persistent Selection**: Selected rows are remembered across different pages.
- **Custom Row Selection**: An overlay panel allows users to specify a number of rows to select.
- **Lazy Selection Strategy**: If the custom selection count exceeds the current page, the app automatically selects rows on subsequent pages as they are loaded, without pre-fetching data.
- **Responsive UI**: Built with PrimeReact components and Tailwind CSS.

## 🛠️ Technical Stack

- **Framework**: React 19
- **Build Tool**: Vite
- **Language**: TypeScript
- **UI Components**: PrimeReact
- **Icons**: Lucide React & PrimeIcons
- **Styling**: Tailwind CSS 4

## 📋 Requirements Met

- [x] Vite + TypeScript setup.
- [x] PrimeReact DataTable implementation.
- [x] Server-side pagination (fetching per page).
- [x] Persistent selection (storing IDs, not objects).
- [x] Custom selection overlay panel.
- [x] No pre-fetching of pages for bulk selection (Lazy Strategy).

## 🔧 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd <repository-folder>
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## 📖 API Reference

This project uses the [Art Institute of Chicago API](https://api.artic.edu/docs/):
`https://api.artic.edu/api/v1/artworks?page={page}&limit={limit}`

## 📝 License

This project is licensed under the Apache-2.0 License.

