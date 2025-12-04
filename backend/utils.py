def convert_to_geojson(xs, ys, matrix):
    features = []
    for i, x in enumerate(xs):
        for j, y in enumerate(ys):
            val = matrix[i][j]
            if val > 0.7:
                level = 'high'
            elif val > 0.4:
                level = 'medium'
            elif val > 0.1:
                level = 'low'
            else:
                level = 'safe'
            features.append({
                'type':'Feature',
                'properties':{'hazard': level, 'value': float(val)},
                'geometry':{'type':'Point', 'coordinates':[float(y), float(x)]}
            })
    return {'type':'FeatureCollection', 'features': features}
