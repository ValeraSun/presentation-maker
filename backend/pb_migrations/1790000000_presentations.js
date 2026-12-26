migrate(
	(app) => {
		const users = app.findCollectionByNameOrId("users");
		users.createRule = "";
		users.fields.getByName("password").min = 6;
		app.save(users);

		const owner = '@request.auth.id != "" && user_id = @request.auth.id';
		const presentations = new Collection({
			type: "base",
			name: "presentations",
			listRule: owner,
			viewRule: owner,
			createRule:
				'@request.auth.id != "" && @request.body.user_id = @request.auth.id',
			updateRule: owner + " && @request.body.user_id:changed = false",
			deleteRule: owner,
			fields: [
				{
					name: "user_id",
					type: "relation",
					collectionId: users.id,
					required: true,
					maxSelect: 1,
					cascadeDelete: true,
				},
				{ name: "name", type: "text", required: true, max: 200 },
				{ name: "data", type: "json", required: true, maxSize: 5000000 },
				{
					name: "thumbnail",
					type: "file",
					protected: true,
					maxSelect: 1,
					maxSize: 5242880,
					mimeTypes: ["image/png", "image/jpeg", "image/webp"],
				},
				{ name: "created", type: "autodate", onCreate: true },
				{ name: "updated", type: "autodate", onCreate: true, onUpdate: true },
			],
		});
		app.save(presentations);

		const imageOwner =
			'@request.auth.id != "" && presentation_id.user_id = @request.auth.id';
		app.save(
			new Collection({
				type: "base",
				name: "images",
				listRule: imageOwner,
				viewRule: imageOwner,
				createRule: imageOwner,
				deleteRule: imageOwner,
				fields: [
					{
						name: "presentation_id",
						type: "relation",
						collectionId: presentations.id,
						required: true,
						maxSelect: 1,
						cascadeDelete: true,
					},
					{
						name: "file",
						type: "file",
						required: true,
						protected: true,
						maxSelect: 1,
						maxSize: 10485760,
						mimeTypes: [
							"image/png",
							"image/jpeg",
							"image/gif",
							"image/webp",
							"image/avif",
						],
					},
					{ name: "created", type: "autodate", onCreate: true },
				],
			}),
		);
	},
	(app) => {
		app.delete(app.findCollectionByNameOrId("images"));
		app.delete(app.findCollectionByNameOrId("presentations"));
		const users = app.findCollectionByNameOrId("users");
		users.fields.getByName("password").min = 8;
		app.save(users);
	},
);
