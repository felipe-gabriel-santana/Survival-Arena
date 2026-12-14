// Deploy no GitHub Pages (workflow pages.yaml define GITHUB_PAGES=true):
// export estático servido em /Survival-Arena/. Electron e dev não mudam.
const isPages = process.env.GITHUB_PAGES === "true";
const basePath = isPages ? "/Survival-Arena" : "";

/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: false,

	...(isPages && {
		output: "export",
		basePath,
		assetPrefix: `${basePath}/`,
		trailingSlash: true,
	}),

	env: {
		NEXT_PUBLIC_BASE_PATH: basePath,
	},

	turbopack: {
		rules: {
			"*.{fx}": {
				loaders: ["raw-loader"],
				as: "*.js",
			},
		},
	},
};

module.exports = nextConfig;
